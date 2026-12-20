import type { Recipe } from "@/domain/recipe/recipe";
import type { RecipeReadRepository } from "@/domain/recipe/recipe-read-repository";
import type {
  RecipeRepository,
  UpdateRecipeInput,
} from "@/domain/recipe/recipe-repository";
import type { RecipeThumbnailStorage } from "@/domain/recipe/recipe-thumbnail-storage";
import { validateRecipeContent } from "@/domain/recipe/recipe-input-validation";

export type UpdateRecipeUsecaseInput = UpdateRecipeInput & {
  actorId: string;
};

/**
 * 作者本人のレシピを更新する。
 */
export const updateRecipeUsecase = async (
  input: UpdateRecipeUsecaseInput,
  recipeReadRepo: RecipeReadRepository,
  recipeRepo: RecipeRepository,
  thumbnailStorage: RecipeThumbnailStorage,
): Promise<Recipe> => {
  const { title } = validateRecipeContent(input);

  const existing = await recipeReadRepo.getRecipeById(input.id);
  if (existing.authorId !== input.actorId) {
    throw new Error("RECIPE_UPDATE_FORBIDDEN");
  }

  const recipe = await recipeRepo.updateWithRelations({
    id: input.id,
    title,
    description: input.description,
    thumbnailPath: input.thumbnailPath,
    servingCount: input.servingCount,
    preparationTimeMinutes: input.preparationTimeMinutes,
    isDraft: input.isDraft,
    ingredients: input.ingredients,
    instructions: input.instructions,
    categories: input.categories,
  });

  if (existing.thumbnailPath && existing.thumbnailPath !== recipe.thumbnailPath) {
    try {
      await thumbnailStorage.remove(existing.thumbnailPath);
    } catch (error) {
      console.error("failed to remove replaced thumbnail", {
        path: existing.thumbnailPath,
        error,
      });
    }
  }

  return recipe;
};
