"use server";

import { revalidatePath } from "next/cache";
import type {
  CreateRecipeResult,
  RecipeInput,
} from "@/domain/recipe/recipe-repository";
import { ERROR_MESSAGES } from "@/domain/shared/constants/error-messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeRepository } from "@/infrastructure/recipe/recipe-repository-impl";
import { createRecipeUsecase } from "@/application/recipe/create-recipe-usecase";
import { toRecipeErrorMessage } from "@/presentation/features/recipe/recipe-action-error";
import {
  toCategoryInputs,
  toIngredientInputs,
  toInstructionInputs,
  type IngredientFormData,
  type InstructionFormData,
} from "@/presentation/features/recipe/form-mapping";

export type CreateRecipeFormData = {
  title: string;
  description: string;
  servingCount: number;
  preparationTimeMinutes: number;
  isDraft: boolean;
  thumbnailPath?: string;
  categoryIds: string[];
  ingredients: IngredientFormData[];
  instructions: InstructionFormData[];
};

/**
 * レシピ登録 Server Action
 */
export async function createRecipeAction(
  formData: CreateRecipeFormData,
): Promise<CreateRecipeResult> {
  try {
    const { supabase, user } = await createAuthedClient();
    const now = new Date();

    const recipeInput: RecipeInput = {
      id: crypto.randomUUID(),
      authorId: user.id,
      createdAt: now,
      updatedAt: now,
      title: formData.title,
      description: formData.description,
      thumbnailPath: formData.thumbnailPath,
      servingCount: formData.servingCount,
      preparationTimeMinutes: formData.preparationTimeMinutes,
      isDraft: formData.isDraft,
      categories: toCategoryInputs(formData.categoryIds),
      ingredients: toIngredientInputs(formData.ingredients),
      instructions: toInstructionInputs(formData.instructions),
    };

    const recipeRepo = createSupabaseRecipeRepository(supabase);
    const recipe = await createRecipeUsecase(recipeInput, recipeRepo);

    revalidatePath("/top");

    return { success: true, recipe };
  } catch (error) {
    return {
      success: false,
      error: toRecipeErrorMessage(error, ERROR_MESSAGES.RECIPE_CREATE_FAILED),
    };
  }
}
