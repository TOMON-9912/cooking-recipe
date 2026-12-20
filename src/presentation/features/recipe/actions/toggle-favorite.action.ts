"use server";

import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseFavoriteRepository } from "@/infrastructure/recipe/favorite-repository-impl";
import { toggleFavoriteUsecase } from "@/application/recipe/toggle-favorite-usecase";

export type ToggleFavoriteActionResult =
  | { success: true; isFavorited: boolean }
  | { success: false; error: string };

export async function toggleFavoriteAction(
  recipeId: string,
): Promise<ToggleFavoriteActionResult> {
  try {
    const { supabase, user } = await createAuthedClient();
    const favoriteRepo = createSupabaseFavoriteRepository(supabase, user.id);

    const result = await toggleFavoriteUsecase(recipeId, favoriteRepo);
    return { success: true, isFavorited: result.isFavorited };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "お気に入りの更新に失敗しました";
    return { success: false, error: message };
  }
}
