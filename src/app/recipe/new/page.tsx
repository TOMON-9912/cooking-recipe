import { RecipeForm } from "@/presentation/features/recipe/components/RecipeForm.client";

export default function Page() {
    return (
        <div className="min-h-[calc(100vh-4rem)]">
            <div className="mx-auto w-full max-w-3xl space-y-2 px-4 py-8 sm:px-8">
                <h1 className="text-3xl font-black text-stone-900">レシピの登録</h1>
                <p className="text-base leading-relaxed">材料と手順を書いて保存します。</p>
            </div>
            <div className="w-full max-w-3xl mx-auto px-4 pb-12">
                <RecipeForm />
            </div>
        </div>
    );
}