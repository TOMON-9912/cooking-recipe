import { RecipeDetailContainer } from "@/presentation/features/recipe/containers/RecipeDetailContainer";

type Props = {
  params: Promise<{ id: string }>;
};

/**
 * レシピ詳細。
 *
 * @param props レシピ ID
 * @returns 詳細画面
 */
export default function RecipeDetailPage({ params }: Props) {
  return <RecipeDetailContainer params={params} />;
}
