import type { Recipe } from "@/domain/recipe/recipe";
import type {
  RecipeInput,
  RecipeRepository,
} from "@/domain/recipe/recipe-repository";
import { validateRecipeContent } from "@/domain/recipe/recipe-input-validation";

/**
 * レシピを新規作成し、材料・手順・カテゴリを保存する。
 *
 * @param input 作成するレシピ
 * @param recipeRepo レシピ書き込みリポジトリ
 * @returns 作成したレシピ
 */
export const createRecipeUsecase = async (
  input: RecipeInput,
  recipeRepo: RecipeRepository,
): Promise<Recipe> => {
  const { title } = validateRecipeContent(input);

  const recipe = await recipeRepo.create({ ...input, title });
  await Promise.all([
    recipeRepo.saveIngredients(recipe.id, input.ingredients),
    recipeRepo.saveInstructions(recipe.id, input.instructions),
    recipeRepo.saveCategories(recipe.id, input.categories),
  ]);
  return recipe;
};
