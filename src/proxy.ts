import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { AUTH_CALLBACK_PATH } from "@/constants/auth";
import { canReadDeveloperDocs } from "@/lib/developer-access";

/** 認証なしでアクセスできるパス */
const PUBLIC_PATHS = [
    "/",
    "/login",
    "/signup",
    "/signup/verify-email",
    // 確認メールのリンクはセッション確立前に到達するため公開が必須
    AUTH_CALLBACK_PATH,
    // LP デザイン案の検証用。採用案の反映後に削除する
    "/lp",
    // keep-alive / 監視用（Supabase Free の pause 対策）
    "/api/health",
];

export async function proxy(request: NextRequest) {
    let supabaseResponse = NextResponse.next({ request });

    // NOTE: createServerClient と supabase.auth.getUser() の間にコードを挟まないこと。
    // セッションが壊れてランダムにログアウトする問題の原因になる。
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value)
                    );
                    supabaseResponse = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;
    const isDocsPath = pathname === "/docs" || pathname.startsWith("/docs/");
    // 手元の next dev では、ログインも開発者の確認もしない
    const docsOpenLocally =
        isDocsPath && process.env.NODE_ENV === "development";
    const isPublic =
        docsOpenLocally ||
        PUBLIC_PATHS.some(
            (p) => pathname === p || pathname.startsWith(`${p}/`)
        );

    if (!user && !isPublic) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.searchParams.set("redirectTo", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // 画像は matcher の対象外なので、ここを通らない。ファイル自体の確認は route が行う。
    if (
        isDocsPath &&
        !canReadDeveloperDocs(user?.id, process.env.DEVELOPER_USER_ID)
    ) {
        const accept = request.headers.get("accept") ?? "";
        const body = accept.includes("text/html")
            ? "ページが見つかりません。"
            : null;
        const denied = new NextResponse(body, {
            status: 404,
            headers: {
                ...(body
                    ? { "Content-Type": "text/plain; charset=utf-8" }
                    : {}),
                "Cache-Control": "private, no-store",
                "X-Robots-Tag": "noindex",
            },
        });
        supabaseResponse.cookies.getAll().forEach((cookie) => {
            denied.cookies.set(cookie);
        });
        return denied;
    }

    // NOTE: supabaseResponse をそのまま返すこと。
    // 新しい NextResponse を返す場合は cookies をコピーすること（セッション維持に必要）。
    return supabaseResponse;
}

export const config = {
    matcher: [
        /*
         * 以下を除く全パスにマッチ:
         * - _next/static  (静的ファイル)
         * - _next/image   (画像最適化)
         * - favicon.ico
         * - 画像拡張子
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
