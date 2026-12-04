import type { Metadata } from "next";
import { RecipeSearchScreen } from "@/features/recipe/recipe-search-screen";
import { APP_NAME } from "@/constants/app";

export const metadata: Metadata = {
  title: `レシピを探す | ${APP_NAME}`,
  description: "キーワードやカテゴリで家族のレシピを検索できます。",
};

type Props = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

/**
 * レシピ検索。
 *
 * @param props 検索クエリ
 * @returns 検索画面
 */
export default function RecipeSearchRoutePage({ searchParams }: Props) {
  return <RecipeSearchScreen searchParams={searchParams} />;
}
