import type { Recipe } from "@/domain/recipe/recipe";
import type { RecipeSearchQuery } from "@/domain/recipe/recipe-search-query";
import type { RecipeSummary } from "@/domain/recipe/recipe-summary";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

export interface RecipeReadRepository {
  getRecipeSummaries(): Promise<RecipeSummary[]>;
  getRecipeById(id: string): Promise<Recipe>;
  getRecipeSummariesBySearchQuery(
    query: RecipeSearchQuery,
  ): Promise<RecipeSummary[]>;
  getRecipeSummariesWithFavoriteBySearchQuery(
    query: RecipeSearchQuery,
  ): Promise<RecipeSummaryWithFavorite[]>;
  getCategoriesForSearchFilter(): Promise<{ slug: string; name: string }[]>;
}
