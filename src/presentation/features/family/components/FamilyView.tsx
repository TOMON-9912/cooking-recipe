import Link from "next/link";
import { CreateFamilyForm } from "@/presentation/features/family/components/CreateFamilyForm.client";
import { FamilyOverviewSection } from "@/presentation/features/family/components/FamilyOverviewSection";
import { InviteFamilyForm } from "@/presentation/features/family/components/InviteFamilyForm.client";
import { CancelFamilyInviteButton } from "@/presentation/features/family/components/CancelFamilyInviteButton.client";
import type { Family } from "@/domain/family/family";
import type { FamilyMember } from "@/domain/family/family-member";
import type { FamilyInviteSummary, MyFamilyInvite } from "@/domain/family/family-invite";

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

type Props = {
    currentUserId: string;
    permanent: boolean;
    family: Family | null;
    members: FamilyMember[];
    isOwner: boolean;
    myInvites: MyFamilyInvite[];
    activeInvites: FamilyInviteSummary[];
};

/**
 * 家族管理画面の表示担当（Presentational）。
 */
export function FamilyView({
    currentUserId,
    permanent,
    family,
    members,
    isOwner,
    myInvites,
    activeInvites,
}: Props) {
    return (
        <div className="min-h-[calc(100vh-4rem)]">
            <div className="mx-auto w-full max-w-3xl space-y-2 px-4 py-8 sm:px-8">
                <h1 className="text-3xl font-black text-stone-900">家族管理</h1>
                <p className="text-base leading-relaxed">
                    {family
                        ? `${family.name}のメンバーと招待です。1つの家族グループは6人までです。`
                        : "家族を作るか、届いている招待から参加できます。"}
                </p>
            </div>
            <div className="w-full max-w-3xl mx-auto px-4 pb-12 space-y-8">
                {!permanent && (
                    <p className="text-sm text-gray-700">
                        招待の発行と参加は、本登録のあとで使えます。
                        <Link href="/signup" className="ml-2 text-emerald-700">
                            本登録へ
                        </Link>
                    </p>
                )}

                {family && (
                    <FamilyOverviewSection
                        family={family}
                        members={members}
                        currentUserId={currentUserId}
                    />
                )}

                {family && myInvites.length > 0 && (
                    <section className="space-y-2">
                        <h2 className="text-lg font-semibold text-gray-900">
                            自分宛ての招待
                        </h2>
                        <p className="text-sm text-gray-700">
                            すでに家族に入っているので、別の家族には参加できません。
                        </p>
                        <ul className="space-y-2">
                            {myInvites.map((invite) => (
                                <li
                                    key={invite.id}
                                    className="text-sm text-gray-700"
                                >
                                    {invite.familyName}（
                                    {formatExpiresAt(invite.expiresAt)} まで）
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {!family && myInvites.length > 0 && (
                    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-gray-900">
                            招待されている家族
                        </h2>
                        <ul className="space-y-2">
                            {myInvites.map((invite) => (
                                <li
                                    key={invite.id}
                                    className="text-sm text-gray-700"
                                >
                                    {invite.familyName}（
                                    {formatExpiresAt(invite.expiresAt)} まで）
                                </li>
                            ))}
                        </ul>
                        {permanent && (
                            <Link
                                href="/family/join"
                                className="inline-flex px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700"
                            >
                                承認画面へ
                            </Link>
                        )}
                    </section>
                )}

                {isOwner && permanent && family && (
                    <div className="space-y-4">
                        <InviteFamilyForm
                            familyId={family.id}
                            hasActiveInvites={activeInvites.length > 0}
                        />
                        {activeInvites.length > 0 && (
                            <ul className="space-y-3">
                                {activeInvites.map((invite) => (
                                    <li
                                        key={invite.id}
                                        className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                {invite.invitedEmail}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {formatExpiresAt(invite.expiresAt)}{" "}
                                                まで
                                            </p>
                                        </div>
                                        <CancelFamilyInviteButton
                                            familyId={family.id}
                                            inviteId={invite.id}
                                        />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                {!family && (
                    <CreateFamilyForm
                        emphasis={myInvites.length > 0 ? "secondary" : "primary"}
                    />
                )}
            </div>
        </div>
    );
}
