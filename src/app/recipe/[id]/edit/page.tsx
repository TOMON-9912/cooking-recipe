import { RecipeEditScreen } from "@/features/recipe/recipe-edit-screen";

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
  return <RecipeEditScreen params={params} />;
}
