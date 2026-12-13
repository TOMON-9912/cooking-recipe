import { RecipeDetailView } from "@/presentation/features/recipe/components/RecipeDetailView";
import { getRecipeById } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { getRecipeDetailUsecase } from "@/application/recipe/get-recipe-detail-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export async function RecipeDetailContainer({ params }: Props) {
  const { id } = await params;

  let recipe: Awaited<ReturnType<typeof getRecipeDetailUsecase>>;
  try {
    recipe = await getRecipeDetailUsecase(id, { getRecipeById });
  } catch {
    notFound();
  }

  const { user } = await createAuthedClient();

  const thumbnailUrl = recipe.thumbnailPath
    ? await getSignedImageUrl(recipe.thumbnailPath)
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
