import { redirect } from "next/navigation";
import { getRecipeSummaries } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { getFavoriteRecipeIds } from "@/infrastructure/recipe/favorite-repository-impl";
import { getRecipeSummariesUsecase } from "@/application/recipe/get-recipe-summaries-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { findProfileByUserId } from "@/infrastructure/profile/profile-repository-impl";
import { TopView } from "@/presentation/features/recipe/components/TopView";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

/**
 * レシピのサムネイルに署名付き URL を付ける。
 *
 * @returns お気に入り付きのレシピ一覧
 */
async function fetchRecipesWithUrls(): Promise<RecipeSummaryWithFavorite[]> {
  const recipes = await getRecipeSummariesUsecase({
    getRecipeSummaries,
    getFavoriteRecipeIds,
  });

  return Promise.all(
    recipes.map(async (recipe) => ({
      ...recipe,
      thumbnailUrl: recipe.thumbnailPath
        ? await getSignedImageUrl(recipe.thumbnailPath)
        : undefined,
    })),
  );
}

/**
 * 作者の表示名を引く。読めない人は空文字にする。
 *
 * @param authorIds 作者のユーザー ID
 * @returns ユーザー ID と表示名の辞書
 */
async function loadAuthorNames(authorIds: string[]): Promise<Record<string, string>> {
  const uniqueIds = [...new Set(authorIds)];
  const entries = await Promise.all(
    uniqueIds.map(async (authorId) => {
      try {
        const profile = await findProfileByUserId(authorId);
        return [authorId, profile?.displayName ?? ""] as const;
      } catch {
        return [authorId, ""] as const;
      }
    }),
  );
  return Object.fromEntries(entries);
}

/**
 * ログイン後のホーム画面の Container（データ取得と認証・リダイレクト担当）。
 */
export async function TopContainer() {
  const { user } = await createAuthedClient();
  const profile = await findProfileByUserId(user.id);

  if (profile === null) {
    redirect("/profile/new");
  }

  let recipes: RecipeSummaryWithFavorite[];
  try {
    recipes = await fetchRecipesWithUrls();
  } catch {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <div className="space-y-3 text-center">
          <p className="text-lg text-stone-700">レシピの取得に失敗しました。</p>
          <p className="text-sm text-stone-500">しばらくしてからもう一度お試しください。</p>
        </div>
      </div>
    );
  }

  const favorites = recipes.filter((recipe) => recipe.isFavorited);
  const recent = [...recipes]
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 8);
  const authorNames = await loadAuthorNames(recent.map((recipe) => recipe.authorId));

  return <TopView favorites={favorites} recent={recent} authorNames={authorNames} />;
}
