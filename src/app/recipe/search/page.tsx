import type { Metadata } from "next";
import { RecipeSearchContainer } from "@/presentation/features/recipe/containers/RecipeSearchContainer";
import { APP_NAME } from "@/presentation/shared/constants/app";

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
  return <RecipeSearchContainer searchParams={searchParams} />;
}
