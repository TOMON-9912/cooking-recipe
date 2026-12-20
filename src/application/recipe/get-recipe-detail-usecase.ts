import type { Recipe } from "@/domain/recipe/recipe";
import type { RecipeReadRepository } from "@/domain/recipe/recipe-read-repository";

export const getRecipeDetailUsecase = async (
  id: string,
  recipeReadRepo: RecipeReadRepository,
): Promise<Recipe> => {
  return recipeReadRepo.getRecipeById(id);
};
