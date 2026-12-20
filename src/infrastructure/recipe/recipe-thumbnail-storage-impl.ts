import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  PutRecipeThumbnailPayload,
  RecipeThumbnailStorage,
} from "@/domain/recipe/recipe-thumbnail-storage";
import { RECIPE_THUMBNAIL_BUCKET } from "@/domain/shared/constants/recipe-thumbnail-upload";

/**
 * Supabase Storage を用いた RecipeThumbnailStorage 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns RecipeThumbnailStorage 実装
 */
export function createSupabaseRecipeThumbnailStorage(
  supabase: SupabaseClient,
): RecipeThumbnailStorage {
  return {
    async put(payload: PutRecipeThumbnailPayload): Promise<{ path: string }> {
      const path = `${payload.authorId}/${crypto.randomUUID()}.${payload.extension}`;

      const { error } = await supabase.storage
        .from(RECIPE_THUMBNAIL_BUCKET)
        .upload(path, Buffer.from(payload.body), {
          contentType: payload.contentType,
          upsert: false,
        });

      if (error) {
        throw new Error(error.message);
      }

      return { path };
    },

    async remove(path: string): Promise<void> {
      const { error } = await supabase.storage
        .from(RECIPE_THUMBNAIL_BUCKET)
        .remove([path]);

      if (error) {
        throw new Error(error.message);
      }
    },
  };
}
