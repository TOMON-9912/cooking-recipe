import { redirect } from "next/navigation";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseProfileRepository } from "@/infrastructure/profile/profile-repository-impl";
import { CreateProfileForm } from "@/presentation/features/profile/components/CreateProfileForm.client";

/**
 * プロフィール作成画面。
 * 作成済みの場合は /top へリダイレクトする。
 */
export async function CreateProfileContainer() {
    const { supabase, user } = await createAuthedClient();
    const profileRepo = createSupabaseProfileRepository(supabase);
    const profile = await profileRepo.findByUserId(user.id);

    if (profile !== null) {
        redirect("/top");
    }

    return (
        <div className="min-h-[calc(100vh-4rem)]">
            <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8">
                <h1 className="text-3xl font-black text-stone-900">プロフィール</h1>
                <p className="mt-3 text-base leading-relaxed">
                    家族に表示される名前とアイコンを選びます。
                </p>
            </div>
            <div className="w-full max-w-3xl mx-auto px-4 pb-12">
                <CreateProfileForm />
            </div>
        </div>
    );
}
