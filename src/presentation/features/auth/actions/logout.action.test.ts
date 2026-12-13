// npm run test:run -- src/features/auth/actions/logout.action.test.ts
// npm run test:coverage -- --coverage.include='src/features/auth/actions/logout.action.ts' src/features/auth/actions/logout.action.test.ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { logoutAction } from "./logout.action";
import { createClient } from "@/infrastructure/supabase/server";

vi.mock("@/infrastructure/supabase/server", () => ({
  createClient: vi.fn(),
}));

describe("logoutAction", () => {
  const signOut = vi.fn().mockResolvedValue({ error: null });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createClient).mockResolvedValue({
      auth: { signOut },
    } as never);
  });

  it("signOut を呼ぶ", async () => {
    await logoutAction();

    expect(createClient).toHaveBeenCalledOnce();
    expect(signOut).toHaveBeenCalledOnce();
  });
});
