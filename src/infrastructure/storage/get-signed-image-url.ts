import type { SupabaseClient } from "@supabase/supabase-js";
import { RECIPE_THUMBNAIL_BUCKET } from "@/domain/shared/constants/recipe-thumbnail-upload";

/** 署名 GET URL の有効期限（秒） */
const SIGNED_URL_EXPIRES_IN = 3600;

/**
 * Supabase Storage に保存された画像パスから署名 URL を生成する。
 * 1 枚の欠損でページ全体を落とさないため、失敗時は undefined を返す。
 *
 * @param supabase 認証済み SupabaseClient
 * @param path バケット内のオブジェクトパス
 * @returns 署名 URL。発行できない場合は undefined
 */
export async function getSignedImageUrl(
  supabase: SupabaseClient,
  path: string,
): Promise<string | undefined> {
  try {
    const { data, error } = await supabase.storage
      .from(RECIPE_THUMBNAIL_BUCKET)
      .createSignedUrl(path, SIGNED_URL_EXPIRES_IN);

    if (error || !data?.signedUrl) {
      return undefined;
    }

    return data.signedUrl;
  } catch {
    return undefined;
  }
}
