import type { SupabaseClient } from "@supabase/supabase-js";
import type { Recipe } from "@/domain/recipe/recipe";
import type { CategoryInput } from "@/domain/recipe/category-repository";
import type { IngredientInput } from "@/domain/recipe/ingredient-repository";
import type { InstructionInput } from "@/domain/recipe/instruction-repository";
import type {
    RecipeInput,
    RecipeRepository,
    UpdateRecipeInput,
} from "@/domain/recipe/recipe-repository";

type RecipeRow = {
    id: string;
    title: string;
    description: string | null;
    thumbnail_url: string | null;
    serving_count: number;
    preparation_time_minutes: number;
    is_draft: boolean;
    author_id: string;
    created_at: string;
    updated_at: string;
};

const toRecipe = (data: RecipeRow): Recipe => ({
    id: data.id,
    title: data.title,
    description: data.description ?? "",
    thumbnailPath: data.thumbnail_url ?? undefined,
    servingCount: data.serving_count,
    preparationTimeMinutes: data.preparation_time_minutes,
    isDraft: data.is_draft,
    authorId: data.author_id,
    ingredients: [],
    instructions: [],
    categories: [],
    createdAt: new Date(data.created_at),
    updatedAt: new Date(data.updated_at),
});

/**
 * Supabase を用いた RecipeRepository（書き込み系）実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns RecipeRepository 実装
 */
export function createSupabaseRecipeRepository(
    supabase: SupabaseClient,
): RecipeRepository {
    return {
        async create(input: RecipeInput): Promise<Recipe> {
            const { data, error } = await supabase
                .from("recipes")
                .insert({
                    id: input.id,
                    title: input.title,
                    description: input.description,
                    thumbnail_url: input.thumbnailPath ?? null,
                    serving_count: input.servingCount,
                    preparation_time_minutes: input.preparationTimeMinutes,
                    is_draft: input.isDraft,
                    author_id: input.authorId,
                })
                .select()
                .single();

            if (error) throw error;
            if (!data) throw new Error("INSERT_FAILED");

            return toRecipe(data as RecipeRow);
        },

        async saveIngredients(
            recipeId: string,
            ingredients: IngredientInput[],
        ): Promise<void> {
            const { error: deleteError } = await supabase
                .from("recipe_ingredients")
                .delete()
                .eq("recipe_id", recipeId);

            if (deleteError) throw deleteError;
            if (ingredients.length === 0) return;

            const insertData = ingredients.map((item) => ({
                recipe_id: recipeId,
                ingredient_id: item.ingredientId ?? null,
                name: item.name,
                quantity_display: item.quantityDisplay,
                quantity_value: item.quantityValue ?? null,
                unit: item.unit,
                note: item.note ?? null,
                order_position: item.order + 1,
            }));

            const { error } = await supabase
                .from("recipe_ingredients")
                .insert(insertData);

            if (error) throw error;
        },

        async saveInstructions(
            recipeId: string,
            instructions: InstructionInput[],
        ): Promise<void> {
            const { error: deleteError } = await supabase
                .from("recipe_instructions")
                .delete()
                .eq("recipe_id", recipeId);

            if (deleteError) throw deleteError;
            if (instructions.length === 0) return;

            const insertData = instructions.map((instruction) => ({
                recipe_id: recipeId,
                step_number: instruction.stepNumber,
                description: instruction.description,
                image_url: instruction.imageUrl ?? null,
            }));

            const { error } = await supabase
                .from("recipe_instructions")
                .insert(insertData);

            if (error) throw error;
        },

        async saveCategories(
            recipeId: string,
            categories: CategoryInput[],
        ): Promise<void> {
            const { error: deleteError } = await supabase
                .from("recipe_categories")
                .delete()
                .eq("recipe_id", recipeId);

            if (deleteError) throw deleteError;
            if (categories.length === 0) return;

            const insertData = categories.map((item) => ({
                recipe_id: recipeId,
                category_id: item.id,
            }));

            const { error } = await supabase
                .from("recipe_categories")
                .insert(insertData);

            if (error) throw error;
        },

        async updateWithRelations(input: UpdateRecipeInput): Promise<Recipe> {
            const { data, error } = await supabase.rpc(
                "update_recipe_with_relations",
                {
                    p_recipe_id: input.id,
                    p_title: input.title,
                    p_description: input.description,
                    p_thumbnail_url: input.thumbnailPath ?? null,
                    p_serving_count: input.servingCount,
                    p_preparation_time_minutes: input.preparationTimeMinutes,
                    p_is_draft: input.isDraft,
                    p_ingredients: input.ingredients.map((item) => ({
                        name: item.name,
                        quantity_display: item.quantityDisplay,
                        quantity_value: item.quantityValue ?? null,
                        unit: item.unit,
                        note: item.note ?? null,
                        order_position: item.order + 1,
                    })),
                    p_instructions: input.instructions.map((item) => ({
                        step_number: item.stepNumber,
                        description: item.description,
                        image_url: item.imageUrl ?? null,
                    })),
                    p_category_ids: input.categories.map(
                        (category) => category.id,
                    ),
                },
            );

            if (error) throw error;
            if (!data) throw new Error("UPDATE_FAILED");

            return toRecipe(data as RecipeRow);
        },
    };
}
