import { describe, expect, it } from "vitest";
import { createTestGuestUser, createTestUser } from "@/test-utils/test-supabase";
import { createSupabaseFamilyRepository } from "@/infrastructure/family/family-repository-impl";
import { createSupabaseFamilyMemberRepository } from "@/infrastructure/family/family-member-repository-impl";
import { createSupabaseFamilyInviteRepository } from "@/infrastructure/family/family-invite-repository-impl";
import { createFamilyUsecase } from "@/application/family/create-family-usecase";
import { getFamilyOverviewUsecase } from "@/application/family/get-family-overview-usecase";
import { createFamilyInviteUsecase } from "@/application/family/create-family-invite-usecase";
import { listFamilyInvitesUsecase } from "@/application/family/list-family-invites-usecase";
import { listMyFamilyInvitesUsecase } from "@/application/family/list-my-family-invites-usecase";
import { cancelFamilyInviteUsecase } from "@/application/family/cancel-family-invite-usecase";
import { joinFamilyUsecase } from "@/application/family/join-family-usecase";

describe("family usecases（実 Supabase 統合テスト）", () => {
    it("家族作成 → 招待発行 → 宛先本人の承認 → メンバー一覧反映まで一気通貫で成立する", async () => {
        const owner = await createTestUser();
        const invitee = await createTestUser();

        const ownerFamilyRepo = createSupabaseFamilyRepository(owner.supabase);
        const ownerMemberRepo = createSupabaseFamilyMemberRepository(owner.supabase);
        const ownerInviteRepo = createSupabaseFamilyInviteRepository(
            owner.supabase,
            owner.userId,
        );

        const inviteeFamilyRepo = createSupabaseFamilyRepository(invitee.supabase);
        const inviteeMemberRepo = createSupabaseFamilyMemberRepository(
            invitee.supabase,
        );
        const inviteeInviteRepo = createSupabaseFamilyInviteRepository(
            invitee.supabase,
            invitee.userId,
        );

        // 未所属の初期状態
        const initialOverview = await getFamilyOverviewUsecase(
            owner.userId,
            ownerFamilyRepo,
            ownerMemberRepo,
        );
        expect(initialOverview).toEqual({ family: null, members: [] });

        // 1. オーナーが家族作成
        const family = await createFamilyUsecase(
            { name: "  田中家  " },
            ownerFamilyRepo,
        );
        expect(family.name).toBe("田中家");
        expect(family.ownerId).toBe(owner.userId);

        // 2 件目の家族作成は ALREADY_IN_FAMILY で拒否される
        await expect(
            createFamilyUsecase({ name: "別家" }, ownerFamilyRepo),
        ).rejects.toThrow("ALREADY_IN_FAMILY");

        // 2. 招待発行（大文字混じりのメールも正規化されて登録される）
        const createdInvite = await createFamilyInviteUsecase(
            {
                familyId: family.id,
                invitedEmail: `  ${invitee.email.toUpperCase()}  `,
            },
            ownerInviteRepo,
        );
        expect(createdInvite.invitedEmail).toBe(invitee.email.toLowerCase());

        // オーナーの有効招待一覧に表示される
        const ownerInvites = await listFamilyInvitesUsecase(
            family.id,
            ownerInviteRepo,
        );
        expect(ownerInvites.map((i) => i.id)).toEqual([createdInvite.id]);

        // 宛先本人の自分宛て招待一覧に表示される
        const myInvites = await listMyFamilyInvitesUsecase(inviteeInviteRepo);
        expect(myInvites).toHaveLength(1);
        expect(myInvites[0].id).toBe(createdInvite.id);
        expect(myInvites[0].familyName).toBe("田中家");

        // 3. 宛先本人が承認して家族に参加
        await joinFamilyUsecase({ inviteId: createdInvite.id }, inviteeInviteRepo);

        // 4. オーナー・参加者の双方から 2 人のメンバーが参照できる
        const afterOverview = await getFamilyOverviewUsecase(
            invitee.userId,
            inviteeFamilyRepo,
            inviteeMemberRepo,
        );
        expect(afterOverview.family?.id).toBe(family.id);
        expect(afterOverview.members.map((m) => m.userId).sort()).toEqual(
            [owner.userId, invitee.userId].sort(),
        );

        // 使用済み招待は有効一覧から消える
        const afterOwnerInvites = await listFamilyInvitesUsecase(
            family.id,
            ownerInviteRepo,
        );
        expect(afterOwnerInvites).toHaveLength(0);
    });

    it("オーナーは未使用の招待を取り消せ、取り消し後は一覧から消える", async () => {
        const owner = await createTestUser();
        const invitee = await createTestUser();

        const familyRepo = createSupabaseFamilyRepository(owner.supabase);
        const inviteRepo = createSupabaseFamilyInviteRepository(
            owner.supabase,
            owner.userId,
        );

        const family = await createFamilyUsecase({ name: "鈴木家" }, familyRepo);
        const invite = await createFamilyInviteUsecase(
            { familyId: family.id, invitedEmail: invitee.email },
            inviteRepo,
        );

        await cancelFamilyInviteUsecase(
            { familyId: family.id, inviteId: invite.id },
            inviteRepo,
        );

        expect(await listFamilyInvitesUsecase(family.id, inviteRepo)).toEqual([]);
    });

    it("ゲストユーザーと非オーナーの招待操作は拒否され、DB に招待が残らない", async () => {
        const owner = await createTestUser();
        const stranger = await createTestUser();
        const guest = await createTestGuestUser();

        const ownerFamilyRepo = createSupabaseFamilyRepository(owner.supabase);
        const ownerInviteRepo = createSupabaseFamilyInviteRepository(
            owner.supabase,
            owner.userId,
        );
        const strangerInviteRepo = createSupabaseFamilyInviteRepository(
            stranger.supabase,
            stranger.userId,
        );
        const guestFamilyRepo = createSupabaseFamilyRepository(guest.supabase);
        const guestInviteRepo = createSupabaseFamilyInviteRepository(
            guest.supabase,
            guest.userId,
        );

        const family = await createFamilyUsecase({ name: "高橋家" }, ownerFamilyRepo);

        // ゲストも自分の家族は 1 件作れるが、招待発行は GUEST_NOT_ALLOWED
        const guestFamily = await createFamilyUsecase(
            { name: "ゲスト家" },
            guestFamilyRepo,
        );
        await expect(
            createFamilyInviteUsecase(
                { familyId: guestFamily.id, invitedEmail: stranger.email },
                guestInviteRepo,
            ),
        ).rejects.toThrow("GUEST_NOT_ALLOWED");

        // 他ユーザーによる招待発行は NOT_OWNER
        await expect(
            createFamilyInviteUsecase(
                { familyId: family.id, invitedEmail: "someone@example.com" },
                strangerInviteRepo,
            ),
        ).rejects.toThrow("NOT_OWNER");

        expect(await listFamilyInvitesUsecase(family.id, ownerInviteRepo)).toEqual(
            [],
        );
    });
});
