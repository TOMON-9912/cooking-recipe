import Link from "next/link";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseFamilyRepository } from "@/infrastructure/family/family-repository-impl";
import { createSupabaseFamilyInviteRepository } from "@/infrastructure/family/family-invite-repository-impl";
import { listMyFamilyInvitesUsecase } from "@/application/family/list-my-family-invites-usecase";
import { JoinFamilyForm } from "@/presentation/features/family/components/JoinFamilyForm.client";

type Props = {
    searchParams: Promise<{ invite?: string }>;
};

/**
 * 期限を画面用の日付にする。
 * @param date 期限
 * @returns 日本語の日付
 */
function formatExpiresAt(date: Date): string {
    return date.toLocaleDateString("ja-JP", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

/**
 * 自分宛ての招待を承認する画面。
 * @param props 事前に選んだ招待
 */
export async function FamilyJoinContainer({ searchParams }: Props) {
    const { invite } = await searchParams;
    const { supabase, user } = await createAuthedClient();
    const familyRepo = createSupabaseFamilyRepository(supabase);
    const inviteRepo = createSupabaseFamilyInviteRepository(supabase, user.id);

    const permanent = await inviteRepo.isPermanentUser();
    const family = permanent ? await familyRepo.findByUserId(user.id) : null;
    const invites = permanent
        ? await listMyFamilyInvitesUsecase(inviteRepo)
        : [];

    return (
        <div className="min-h-[calc(100vh-4rem)]">
            <div className="mx-auto w-full max-w-lg space-y-8 px-4 py-8 sm:px-8">
                <div className="space-y-3">
                    <h1 className="text-3xl font-black text-stone-900">家族への参加</h1>
                    <p className="text-base leading-relaxed">
                        下の家族名が招待された家族と同じかを確かめてください。同じなら、この家族に参加するを選んでください。
                    </p>
                </div>

                {!permanent && (
                    <div className="space-y-3">
                        <p className="text-sm text-gray-700">
                            ゲストのままでは参加できません。本登録してから、もう一度開いてください。
                        </p>
                        <Link href="/signup" className="text-sm text-emerald-700">
                            本登録へ
                        </Link>
                    </div>
                )}

                {permanent && family && (
                    <div className="space-y-3">
                        <p className="text-sm text-gray-700">
                            すでに家族に入っています
                        </p>
                        <Link
                            href="/family"
                            className="inline-flex px-6 py-3 bg-white text-emerald-700 border border-emerald-200 rounded-lg"
                        >
                            家族グループを見る
                        </Link>
                    </div>
                )}

                {permanent && !family && invites.length === 0 && (
                    <div className="space-y-3">
                        <p className="text-sm text-gray-700">
                            この招待は使えません。オーナーに、もう一度発行してもらってください。
                        </p>
                        <Link href="/family" className="text-sm text-emerald-700">
                            家族グループへ
                        </Link>
                    </div>
                )}

                {permanent && !family && invites.length > 0 && (
                    <JoinFamilyForm
                        selectedInviteId={invite}
                        invites={invites.map((item) => ({
                            id: item.id,
                            familyName: item.familyName,
                            expiresAtLabel: formatExpiresAt(item.expiresAt),
                        }))}
                    />
                )}
            </div>
        </div>
    );
}
