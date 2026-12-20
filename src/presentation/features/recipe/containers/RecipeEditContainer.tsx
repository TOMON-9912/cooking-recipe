import { notFound } from "next/navigation";
import { RecipeForm } from "@/presentation/features/recipe/components/RecipeForm.client";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { getRecipeDetailUsecase } from "@/application/recipe/get-recipe-detail-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";

type Props = {
  params: Promise<{ id: string }>;
};

/**
 * レシピ編集画面。作者本人だけが開ける。
 */
export async function RecipeEditContainer({ params }: Props) {
  const { id } = await params;
  const { supabase, user } = await createAuthedClient();
  const recipeReadRepo = createSupabaseRecipeReadRepository(supabase);

  let recipe: Awaited<ReturnType<typeof getRecipeDetailUsecase>>;
  try {
    recipe = await getRecipeDetailUsecase(id, recipeReadRepo);
  } catch {
    notFound();
  }

  if (recipe.authorId !== user.id) {
    notFound();
  }

  const thumbnailUrl = recipe.thumbnailPath
    ? await getSignedImageUrl(supabase, recipe.thumbnailPath)
    : undefined;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="mx-auto w-full max-w-3xl space-y-2 px-4 py-8 sm:px-8">
        <h1 className="text-3xl font-black text-stone-900">レシピの編集</h1>
        <p className="text-base leading-relaxed">内容を直して保存します。</p>
      </div>
      <div className="w-full max-w-3xl mx-auto px-4 pb-12">
        <RecipeForm recipe={recipe} thumbnailUrl={thumbnailUrl} />
      </div>
    </div>
  );
}
