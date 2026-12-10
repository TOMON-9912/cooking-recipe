import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { getRecipeSummaries } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { getFavoriteRecipeIds } from "@/infrastructure/recipe/favorite-repository-impl";
import { getRecipeSummariesUsecase } from "@/application/recipe/get-recipe-summaries-usecase";
import { getSignedImageUrl } from "@/lib/get-signed-image-url";
import { ToastFromSearchParams } from "@/features/shell/components/ToastFromSearchParams";
import { createAuthedClient } from "@/lib/supabase/server";
import { findProfileByUserId } from "@/infrastructure/profile/profile-repository-impl";
import type { RecipeSummaryWithFavorite } from "@/types/recipe";

const NOTICES = [
  {
    body: "ゲストで作ったレシピはしばらくすると消えます。残すときは会員登録してください。",
  },
  {
    body: "1つの家族グループは6人までです。",
  },
] as const;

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
 * @returns ユーザー ID と表示名
 */
async function loadAuthorNames(authorIds: string[]): Promise<Map<string, string>> {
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
  return new Map(entries);
}

/**
 * 今日、きのう、それ以外の日付にする。
 *
 * @param date 記録の日時
 * @returns 画面に出す日付
 */
function formatActivityDate(date: Date): string {
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / 86_400_000,
  );
  if (diffDays === 0) return "今日";
  if (diffDays === 1) return "きのう";
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

/**
 * 登録か更新かを、表示名つきの一文にする。
 *
 * @param recipe レシピ
 * @param authorName 作者の表示名。不明なら空
 * @returns 記録の一文
 */
function activitySentence(recipe: RecipeSummaryWithFavorite, authorName: string): string {
  const verb =
    recipe.updatedAt.getTime() - recipe.createdAt.getTime() > 60_000
      ? "更新しました。"
      : "登録しました。";
  if (authorName.length > 0) {
    return `${authorName}さんが${recipe.title}を${verb}`;
  }
  return `${recipe.title}を${verb}`;
}

/**
 * ログイン後のホーム。探す入口、お気に入り、お知らせ、最近の記録を出す。
 *
 * @returns ホーム
 */
export async function TopScreen() {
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-12">
      <ToastFromSearchParams />
      <h1 className="text-3xl font-black text-stone-900 sm:text-4xl">ホーム</h1>
      <Link
        href="/recipe/search"
        className="mt-6 flex h-14 items-center gap-3 rounded-full bg-white px-5 shadow-sm"
      >
        <Search className="h-5 w-5 shrink-0 text-stone-400" />
        <span className="text-base text-stone-400">料理名で探す</span>
      </Link>

      <section className="mt-10">
        <h2 className="text-xl font-black text-stone-900">お気に入り</h2>
        {favorites.length === 0 ? (
          <div className="mt-4 rounded-[2rem] bg-white p-5 shadow-sm">
            <p className="text-base leading-relaxed">お気に入りはまだありません。</p>
            <Link href="/recipe/search" className="mt-3 inline-block font-bold text-emerald-700">
              レシピを探す
            </Link>
          </div>
        ) : (
          <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {favorites.map((recipe) => (
              <li key={recipe.id} className="w-40 shrink-0">
                <Link
                  href={`/recipe/${recipe.id}`}
                  className="block overflow-hidden rounded-[2rem] bg-white shadow-sm"
                >
                  <span className="relative block aspect-[4/3] w-full bg-amber-100">
                    {recipe.thumbnailUrl && (
                      <Image
                        src={recipe.thumbnailUrl}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span className="block p-3">
                    <span className="block font-bold text-stone-900">{recipe.title}</span>
                    <span className="mt-1 block text-sm text-stone-500">
                      {recipe.preparationTimeMinutes}分
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-black text-stone-900">お知らせ</h2>
        <ul className="mt-4 space-y-4">
          {NOTICES.map((notice) => (
            <li key={notice.body} className="rounded-[2rem] bg-white p-5 shadow-sm">
              <p className="text-sm font-bold text-amber-700">運営</p>
              <p className="mt-3 text-base leading-relaxed">{notice.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-black text-stone-900">最近のレシピ</h2>
        {recent.length === 0 ? (
          <div className="mt-4 rounded-[2rem] bg-white p-5 shadow-sm">
            <p className="text-base leading-relaxed">レシピはまだありません。</p>
            <Link href="/recipe/new" className="mt-3 inline-block font-bold text-emerald-700">
              レシピを登録する
            </Link>
          </div>
        ) : (
          <ol className="mt-4 space-y-4">
            {recent.map((recipe) => (
              <li key={recipe.id}>
                <Link
                  href={`/recipe/${recipe.id}`}
                  className="flex gap-4 rounded-[2rem] bg-white p-4 shadow-sm"
                >
                  <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-amber-100">
                    {recipe.thumbnailUrl && (
                      <Image
                        src={recipe.thumbnailUrl}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm text-stone-500">
                      {formatActivityDate(recipe.updatedAt)}
                    </span>
                    <span className="mt-1 block text-base font-bold leading-relaxed text-stone-900">
                      {activitySentence(recipe, authorNames.get(recipe.authorId) ?? "")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
