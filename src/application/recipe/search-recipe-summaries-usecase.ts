import type { RecipeReadRepository } from "@/domain/recipe/recipe-read-repository";
import type { RecipeSearchQuery } from "@/domain/recipe/recipe-search-query";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

export const searchRecipeSummaries = async (
  query: RecipeSearchQuery,
  recipeReadRepo: RecipeReadRepository,
): Promise<RecipeSummaryWithFavorite[]> => {
  return recipeReadRepo.getRecipeSummariesWithFavoriteBySearchQuery(query);
};
