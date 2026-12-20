import type { Recipe } from "@/domain/recipe/recipe";
import type { CategoryInput } from "./category-repository";
import type { IngredientInput } from "./ingredient-repository";
import type { InstructionInput } from "./instruction-repository";

export type RecipeInput = {
    id: string;
    title: string;
    description: string;
    thumbnailPath?: string;
    servingCount: number;
    preparationTimeMinutes: number;
    /** true: 一時保存中、false: 公開済み */
    isDraft: boolean;
    ingredients: IngredientInput[];
    instructions: InstructionInput[];
    categories: CategoryInput[];
    authorId: string;
    createdAt: Date;
    updatedAt: Date;
};

/** レシピ作成時の入力。id / authorId / createdAt / updatedAt はサーバーで付与する */
export type CreateRecipeInput = Omit<
    RecipeInput,
    "id" | "authorId" | "createdAt" | "updatedAt"
>;

/** レシピ作成の結果 */
export type CreateRecipeResult =
    | { success: true; recipe: Recipe }
    | { success: false; error: string };

/**
 * レシピ本体と関連データの更新内容。
 * 材料・手順・カテゴリは差分ではなく渡した内容で置き換える。
 */
export type UpdateRecipeInput = {
    id: string;
    title: string;
    description: string;
    /** null のときサムネイルを外す */
    thumbnailPath?: string | null;
    servingCount: number;
    preparationTimeMinutes: number;
    isDraft: boolean;
    ingredients: IngredientInput[];
    instructions: InstructionInput[];
    categories: CategoryInput[];
};

/** レシピ更新の結果 */
export type UpdateRecipeResult =
    | { success: true; recipe: Recipe }
    | { success: false; error: string };

/** レシピ集約の書き込み契約 */
export interface RecipeRepository {
    create(input: RecipeInput): Promise<Recipe>;
    saveIngredients(recipeId: string, ingredients: IngredientInput[]): Promise<void>;
    saveInstructions(recipeId: string, instructions: InstructionInput[]): Promise<void>;
    saveCategories(recipeId: string, categories: CategoryInput[]): Promise<void>;
    updateWithRelations(input: UpdateRecipeInput): Promise<Recipe>;
}