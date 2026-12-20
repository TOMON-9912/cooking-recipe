import { redirect } from "next/navigation";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { createSupabaseFavoriteRepository } from "@/infrastructure/recipe/favorite-repository-impl";
import { createSupabaseProfileRepository } from "@/infrastructure/profile/profile-repository-impl";
import { getRecipeSummariesUsecase } from "@/application/recipe/get-recipe-summaries-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";
import { TopView } from "@/presentation/features/recipe/components/TopView";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

/**
 * ログイン後のホーム画面の Container（データ取得と認証・リダイレクト担当）。
 */
export async function TopContainer() {
  const { supabase, user } = await createAuthedClient();
  const profileRepo = createSupabaseProfileRepository(supabase);
  const profile = await profileRepo.findByUserId(user.id);

  if (profile === null) {
    redirect("/profile/new");
  }

  const recipeReadRepo = createSupabaseRecipeReadRepository(supabase);
  const favoriteRepo = createSupabaseFavoriteRepository(supabase, user.id);

  let recipes: RecipeSummaryWithFavorite[];
  try {
    const rawRecipes = await getRecipeSummariesUsecase(
      recipeReadRepo,
      favoriteRepo,
    );
    recipes = await Promise.all(
      rawRecipes.map(async (recipe) => ({
        ...recipe,
        thumbnailUrl: recipe.thumbnailPath
          ? await getSignedImageUrl(supabase, recipe.thumbnailPath)
          : undefined,
      })),
    );
  } catch {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <p className="text-lg text-stone-700">レシピの取得に失敗しました。</p>
          <p className="text-sm text-stone-500">
            しばらくしてからもう一度お試しください。
          </p>
        </div>
      </div>
    );
  }

  const favorites = recipes.filter((recipe) => recipe.isFavorited);
  const recent = [...recipes]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 8);

  const uniqueAuthorIds = [...new Set(recent.map((recipe) => recipe.authorId))];
  const authorEntries = await Promise.all(
    uniqueAuthorIds.map(async (authorId) => {
      try {
        const authorProfile = await profileRepo.findByUserId(authorId);
        return [authorId, authorProfile?.displayName ?? ""] as const;
      } catch {
        return [authorId, ""] as const;
      }
    }),
  );
  const authorNames = Object.fromEntries(authorEntries);

  return (
    <TopView favorites={favorites} recent={recent} authorNames={authorNames} />
  );
}
