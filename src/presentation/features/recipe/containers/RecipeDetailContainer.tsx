import { notFound } from "next/navigation";
import { RecipeDetailView } from "@/presentation/features/recipe/components/RecipeDetailView";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { getRecipeDetailUsecase } from "@/application/recipe/get-recipe-detail-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";

type Props = {
  params: Promise<{ id: string }>;
};

export async function RecipeDetailContainer({ params }: Props) {
  const { id } = await params;
  const { supabase, user } = await createAuthedClient();
  const recipeReadRepo = createSupabaseRecipeReadRepository(supabase);

  let recipe: Awaited<ReturnType<typeof getRecipeDetailUsecase>>;
  try {
    recipe = await getRecipeDetailUsecase(id, recipeReadRepo);
  } catch {
    notFound();
  }

  const thumbnailUrl = recipe.thumbnailPath
    ? await getSignedImageUrl(supabase, recipe.thumbnailPath)
    : undefined;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-3xl mx-auto px-4 py-6">
        <RecipeDetailView
          recipe={recipe}
          thumbnailUrl={thumbnailUrl}
          canEdit={recipe.authorId === user.id}
        />
      </div>
    </div>
  );
}
