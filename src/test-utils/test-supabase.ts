import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type TestSupabaseConfig = {
  apiUrl: string;
  publishableKey: string;
  secretKey: string;
  databaseUrl: string;
};

let cachedConfig: TestSupabaseConfig | null = null;

function parseEnvLines(output: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of output.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    result[key] = rawValue.replace(/^["']|["']$/g, "");
  }
  return result;
}

/**
 * テスト専用 Supabase（supabase-test）の接続情報を環境変数、または
 * `supabase --workdir supabase-test status -o env` から動的に取得する。
 */
export function getTestSupabaseConfig(): TestSupabaseConfig {
  if (cachedConfig) return cachedConfig;

  const envUrl = process.env.TEST_SUPABASE_URL;
  const envPublishable = process.env.TEST_SUPABASE_PUBLISHABLE_KEY;
  const envSecret = process.env.TEST_SUPABASE_SECRET_KEY;
  const envDb = process.env.TEST_DATABASE_URL;

  if (envUrl && envPublishable && envSecret) {
    cachedConfig = {
      apiUrl: envUrl,
      publishableKey: envPublishable,
      secretKey: envSecret,
      databaseUrl:
        envDb ?? "postgresql://postgres:postgres@127.0.0.1:55322/postgres",
    };
    return cachedConfig;
  }

  const raw = execFileSync(
    "npx",
    ["supabase", "--workdir", "supabase-test", "status", "-o", "env"],
    { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] },
  );
  const parsed = parseEnvLines(raw);

  const apiUrl = envUrl ?? parsed.API_URL ?? "http://127.0.0.1:55321";
  const publishableKey =
    envPublishable ?? parsed.PUBLISHABLE_KEY ?? parsed.ANON_KEY;
  const secretKey = envSecret ?? parsed.SECRET_KEY ?? parsed.SERVICE_ROLE_KEY;
  const databaseUrl =
    envDb ??
    parsed.DB_URL ??
    "postgresql://postgres:postgres@127.0.0.1:55322/postgres";

  if (!publishableKey || !secretKey) {
    throw new Error(
      "テスト専用 Supabase のキーを取得できませんでした。`npm run test:db:start` を実行してください。",
    );
  }

  cachedConfig = { apiUrl, publishableKey, secretKey, databaseUrl };
  return cachedConfig;
}

export type TestUserContext = {
  userId: string;
  email: string;
  password: string;
  supabase: SupabaseClient;
};

export type TestGuestContext = {
  userId: string;
  supabase: SupabaseClient;
};

/** サービスロール権限の管理者クライアントを生成する（テストデータ準備・事後状態確認用） */
export function createAdminClient(): SupabaseClient {
  const { apiUrl, secretKey } = getTestSupabaseConfig();
  return createClient(apiUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/** 未認証の匿名クライアントを生成する */
export function createAnonClient(): SupabaseClient {
  const { apiUrl, publishableKey } = getTestSupabaseConfig();
  return createClient(apiUrl, publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * テスト専用の独立した確認済み本登録ユーザーを作成し、ログイン済み SupabaseClient を返す。
 */
export async function createTestUser(options?: {
  email?: string;
  password?: string;
}): Promise<TestUserContext> {
  const email = options?.email ?? `test-${randomUUID()}@example.com`;
  const password = options?.password ?? "TestPassword123!";
  const admin = createAdminClient();

  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (createError || !created.user) {
    throw new Error(
      `Failed to create test user: ${createError?.message ?? "unknown"}`,
    );
  }

  const supabase = createAnonClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    throw new Error(`Failed to sign in test user: ${signInError.message}`);
  }

  return {
    userId: created.user.id,
    email,
    password,
    supabase,
  };
}

/**
 * テスト専用の独立した匿名（ゲスト）ユーザーを作成し、ログイン済み SupabaseClient を返す。
 */
export async function createTestGuestUser(): Promise<TestGuestContext> {
  const supabase = createAnonClient();
  const { data, error } = await supabase.auth.signInAnonymously();

  if (error || !data.user) {
    throw new Error(
      `Failed to sign in anonymous test user: ${error?.message ?? "unknown"}`,
    );
  }

  return {
    userId: data.user.id,
    supabase,
  };
}
