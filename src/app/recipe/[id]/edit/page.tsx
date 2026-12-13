import { RecipeEditContainer } from "@/presentation/features/recipe/containers/RecipeEditContainer";

type Props = {
  params: Promise<{ id: string }>;
};

/**
 * レシピ編集画面。
 *
 * @param props レシピ ID
 * @returns 編集画面
 */
export default function RecipeEditPage({ params }: Props) {
  return <RecipeEditContainer params={params} />;
}
