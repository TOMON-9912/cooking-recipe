import type { RecipeSummary } from "@/domain/recipe/recipe-summary";

export interface RecipeReadRepository {
  getRecipeSummaries(): Promise<RecipeSummary[]>;
}
