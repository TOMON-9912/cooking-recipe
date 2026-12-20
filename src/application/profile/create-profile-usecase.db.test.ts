import { describe, expect, it } from "vitest";
import { createTestUser } from "@/test-utils/test-supabase";
import { createSupabaseProfileRepository } from "@/infrastructure/profile/profile-repository-impl";
import { createProfileUsecase } from "@/application/profile/create-profile-usecase";

describe("createProfileUsecase（実 Supabase 統合テスト）", () => {
    it("新規プロフィールを作成して読み戻せる", async () => {
        const user = await createTestUser();
        const profileRepo = createSupabaseProfileRepository(user.supabase);

        const created = await createProfileUsecase(
            {
                userId: user.userId,
                displayName: "  太郎  ",
                avatarIcon: "chef-hat",
            },
            profileRepo,
        );

        expect(created.userId).toBe(user.userId);
        expect(created.displayName).toBe("太郎");
        expect(created.avatarIcon).toBe("chef-hat");

        const fetched = await profileRepo.findByUserId(user.userId);
        expect(fetched?.displayName).toBe("太郎");
        expect(fetched?.avatarIcon).toBe("chef-hat");
    });

    it("既にプロフィールがある場合は PROFILE_ALREADY_EXISTS で拒否し、既存の表示名を保つ", async () => {
        const user = await createTestUser();
        const profileRepo = createSupabaseProfileRepository(user.supabase);

        await createProfileUsecase(
            {
                userId: user.userId,
                displayName: "初回名前",
                avatarIcon: "smile",
            },
            profileRepo,
        );

        await expect(
            createProfileUsecase(
                {
                    userId: user.userId,
                    displayName: "二回目",
                    avatarIcon: "heart",
                },
                profileRepo,
            ),
        ).rejects.toThrow("PROFILE_ALREADY_EXISTS");

        const fetched = await profileRepo.findByUserId(user.userId);
        expect(fetched?.displayName).toBe("初回名前");
    });

    it("RLS により他人のユーザー ID でのプロフィール作成は拒否される", async () => {
        const userA = await createTestUser();
        const userB = await createTestUser();
        const repoAsA = createSupabaseProfileRepository(userA.supabase);

        await expect(
            repoAsA.create({
                userId: userB.userId,
                displayName: "なりすまし",
                avatarIcon: "user",
            }),
        ).rejects.toThrow();

        const repoAsB = createSupabaseProfileRepository(userB.supabase);
        expect(await repoAsB.findByUserId(userB.userId)).toBeNull();
    });
});
