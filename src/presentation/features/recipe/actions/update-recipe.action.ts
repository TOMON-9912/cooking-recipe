"use server";

import { revalidatePath } from "next/cache";
import type { UpdateRecipeResult } from "@/domain/recipe/recipe-repository";
import { ERROR_MESSAGES } from "@/domain/shared/constants/error-messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeRepository } from "@/infrastructure/recipe/recipe-repository-impl";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { createSupabaseRecipeThumbnailStorage } from "@/infrastructure/recipe/recipe-thumbnail-storage-impl";
import { updateRecipeUsecase } from "@/application/recipe/update-recipe-usecase";
import { toRecipeErrorMessage } from "@/presentation/features/recipe/recipe-action-error";
import {
  toCategoryInputs,
  toIngredientInputs,
  toInstructionInputs,
  type IngredientFormData,
  type InstructionFormData,
} from "@/presentation/features/recipe/form-mapping";

export type UpdateRecipeFormData = {
  id: string;
  title: string;
  description: string;
  servingCount: number;
  preparationTimeMinutes: number;
  isDraft: boolean;
  thumbnailPath?: string | null;
  categoryIds: string[];
  ingredients: IngredientFormData[];
  instructions: InstructionFormData[];
};

export async function updateRecipeAction(
  formData: UpdateRecipeFormData,
): Promise<UpdateRecipeResult> {
  try {
    const { supabase, user } = await createAuthedClient();
    const recipeReadRepo = createSupabaseRecipeReadRepository(supabase);
    const recipeRepo = createSupabaseRecipeRepository(supabase);
    const thumbnailStorage = createSupabaseRecipeThumbnailStorage(supabase);

    const recipe = await updateRecipeUsecase(
      {
        id: formData.id,
        actorId: user.id,
        title: formData.title,
        description: formData.description,
        thumbnailPath: formData.thumbnailPath,
        servingCount: formData.servingCount,
        preparationTimeMinutes: formData.preparationTimeMinutes,
        isDraft: formData.isDraft,
        categories: toCategoryInputs(formData.categoryIds),
        ingredients: toIngredientInputs(formData.ingredients),
        instructions: toInstructionInputs(formData.instructions),
      },
      recipeReadRepo,
      recipeRepo,
      thumbnailStorage,
    );

    revalidatePath("/top");
    revalidatePath(`/recipe/${recipe.id}`);

    return { success: true, recipe };
  } catch (error) {
    return {
      success: false,
      error: toRecipeErrorMessage(error, ERROR_MESSAGES.RECIPE_UPDATE_FAILED),
    };
  }
}
