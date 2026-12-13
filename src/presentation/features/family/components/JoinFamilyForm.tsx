"use client";

import { useActionState } from "react";
import { joinFamilyAction } from "@/presentation/features/family/actions/join-family.action";
import type { JoinFamilyResult } from "@/presentation/features/family/actions/join-family.action";
import { Button } from "@/presentation/shared/components/ui/button";

type InviteChoice = {
    id: string;
    familyName: string;
    expiresAtLabel: string;
};

type Props = {
    invites: InviteChoice[];
    selectedInviteId?: string;
};

/**
 * 自分宛ての招待から 1 件を選んで参加する。
 * @param props 選べる招待
 */
export function JoinFamilyForm({ invites, selectedInviteId }: Props) {
    const [state, formAction, isPending] = useActionState<
        JoinFamilyResult | null,
        FormData
    >(joinFamilyAction, null);
    const defaultId = selectedInviteId ?? invites[0]?.id;

    return (
        <form action={formAction} className="space-y-4">
            <fieldset className="space-y-3 rounded-[2rem] bg-white p-6 shadow-sm">
                <legend className="text-sm font-bold text-amber-700">招待</legend>
                {invites.map((invite) => (
                    <label
                        key={invite.id}
                        className="flex items-start gap-3"
                    >
                        <input
                            type="radio"
                            name="inviteId"
                            value={invite.id}
                            defaultChecked={invite.id === defaultId}
                            className="mt-1"
                        />
                        <span>
                            <span className="block text-2xl font-black text-stone-900">
                                {invite.familyName}
                            </span>
                            <span className="block text-sm text-gray-500">
                                {invite.expiresAtLabel} まで
                            </span>
                        </span>
                    </label>
                ))}
            </fieldset>
            {state && (
                <p className="text-sm text-rose-700">{state.error}</p>
            )}
            <Button
                type="submit"
                disabled={isPending}
                className="h-14 w-full rounded-full bg-emerald-600 text-lg font-bold hover:bg-emerald-700"
            >
                {isPending ? "参加しています..." : "この家族に参加する"}
            </Button>
        </form>
    );
}
