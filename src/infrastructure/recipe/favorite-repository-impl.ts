import type { SupabaseClient } from "@supabase/supabase-js";
import type { FavoriteRepository } from "@/domain/recipe/favorite-repository";

/**
 * Supabase を用いた FavoriteRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @param userId ログイン中ユーザーの ID
 * @returns FavoriteRepository 実装
 */
export function createSupabaseFavoriteRepository(
  supabase: SupabaseClient,
  userId: string,
): FavoriteRepository {
  return {
    async getFavoriteRecipeIds(): Promise<string[]> {
      const { data, error } = await supabase
        .from("recipe_favorites")
        .select("recipe_id")
        .eq("user_id", userId);

      if (error) throw error;
      return (data ?? []).map((row) => row.recipe_id);
    },

    async addFavorite(recipeId: string): Promise<void> {
      const { error } = await supabase
        .from("recipe_favorites")
        .insert({ user_id: userId, recipe_id: recipeId });

      if (error) throw error;
    },

    async removeFavorite(recipeId: string): Promise<void> {
      const { error } = await supabase
        .from("recipe_favorites")
        .delete()
        .eq("user_id", userId)
        .eq("recipe_id", recipeId);

      if (error) throw error;
    },
  };
}
