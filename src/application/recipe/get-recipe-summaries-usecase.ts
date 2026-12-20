import type { FavoriteRepository } from "@/domain/recipe/favorite-repository";
import type { RecipeReadRepository } from "@/domain/recipe/recipe-read-repository";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

/**
 * レシピサマリー一覧を取得し、お気に入りフラグを付与して返す。
 */
export const getRecipeSummariesUsecase = async (
  recipeReadRepo: RecipeReadRepository,
  favoriteRepo: FavoriteRepository,
): Promise<RecipeSummaryWithFavorite[]> => {
  const [summaries, favoriteIds] = await Promise.all([
    recipeReadRepo.getRecipeSummaries(),
    favoriteRepo.getFavoriteRecipeIds(),
  ]);

  const favoriteSet = new Set(favoriteIds);

  return summaries.map((summary) => ({
    ...summary,
    isFavorited: favoriteSet.has(summary.id),
  }));
};
