import type { SupabaseClient } from "@supabase/supabase-js";
import type { Recipe } from "@/domain/recipe/recipe";
import type { RecipeReadRepository } from "@/domain/recipe/recipe-read-repository";
import type { RecipeSearchQuery } from "@/domain/recipe/recipe-search-query";
import type { RecipeSummary } from "@/domain/recipe/recipe-summary";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

type RecipeSummaryViewRow = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  serving_count: number;
  preparation_time_minutes: number;
  is_draft: boolean;
  author_id: string;
  categories: unknown;
  created_at: string;
  updated_at: string;
};

type RecipeSummaryWithFavoriteViewRow = RecipeSummaryViewRow & {
  is_favorited: boolean;
};

const mapRecipeSummaryViewRow = (row: RecipeSummaryViewRow): RecipeSummary => ({
  id: row.id,
  title: row.title,
  description: row.description ?? "",
  thumbnailPath: row.thumbnail_url ?? undefined,
  servingCount: row.serving_count,
  preparationTimeMinutes: row.preparation_time_minutes,
  isDraft: row.is_draft,
  authorId: row.author_id,
  categories:
    (row.categories as Array<{
      id: string;
      name: string;
      slug: string;
    }>) ?? [],
  createdAt: new Date(row.created_at),
  updatedAt: new Date(row.updated_at),
});

type SearchRecipeIdResolution = "all" | "none" | string[];

const resolveSearchRecipeSummaryIds = async (
  supabase: SupabaseClient,
  query: RecipeSearchQuery,
): Promise<SearchRecipeIdResolution> => {
  const keyword = query.keyword.trim();
  let idFilter: string[] | null = null;

  if (keyword.length > 0) {
    const { data, error: rpcError } = await supabase.rpc(
      "recipe_summaries_ids_matching_keyword",
      { search_keyword: keyword },
    );
    if (rpcError) throw rpcError;
    const keywordIds = (data ?? []) as string[];
    if (keywordIds.length === 0) return "none";
    idFilter = keywordIds;
  }

  if (query.categorySlug) {
    const { data: cat, error: catError } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", query.categorySlug)
      .maybeSingle();

    if (catError) throw catError;
    if (!cat) return "none";

    const { data: links, error: linkError } = await supabase
      .from("recipe_categories")
      .select("recipe_id")
      .eq("category_id", cat.id);

    if (linkError) throw linkError;
    const categoryIds = [...new Set((links ?? []).map((r) => r.recipe_id))];
    if (categoryIds.length === 0) return "none";

    if (idFilter !== null) {
      const categorySet = new Set(categoryIds);
      idFilter = idFilter.filter((id) => categorySet.has(id));
      if (idFilter.length === 0) return "none";
    } else {
      idFilter = categoryIds;
    }
  }

  if (idFilter === null) return "all";
  return idFilter;
};

/**
 * Supabase を用いた RecipeReadRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns RecipeReadRepository 実装
 */
export function createSupabaseRecipeReadRepository(
  supabase: SupabaseClient,
): RecipeReadRepository {
  return {
    async getRecipeSummaries(): Promise<RecipeSummary[]> {
      const { data, error } = await supabase
        .from("recipe_summaries")
        .select("*")
        .eq("is_draft", false)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      if (!data) return [];

      return data.map((row) =>
        mapRecipeSummaryViewRow(row as RecipeSummaryViewRow),
      );
    },

    async getRecipeById(id: string): Promise<Recipe> {
      const { data: recipe, error: recipeError } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", id)
        .single();

      if (recipeError) throw recipeError;
      if (!recipe) throw new Error("RECIPE_NOT_FOUND");

      const [ingredientsResult, instructionsResult, categoriesResult] =
        await Promise.all([
          supabase
            .from("recipe_ingredients")
            .select("*")
            .eq("recipe_id", id)
            .order("order_position"),
          supabase
            .from("recipe_instructions")
            .select("*")
            .eq("recipe_id", id)
            .order("step_number"),
          supabase
            .from("recipe_categories")
            .select("category_id, categories(id, name, slug)")
            .eq("recipe_id", id),
        ]);

      if (ingredientsResult.error) throw ingredientsResult.error;
      if (instructionsResult.error) throw instructionsResult.error;
      if (categoriesResult.error) throw categoriesResult.error;

      return {
        id: recipe.id,
        title: recipe.title,
        description: recipe.description ?? "",
        thumbnailPath: recipe.thumbnail_url ?? undefined,
        servingCount: recipe.serving_count,
        preparationTimeMinutes: recipe.preparation_time_minutes,
        isDraft: recipe.is_draft,
        authorId: recipe.author_id,
        ingredients: (ingredientsResult.data ?? []).map((row) => ({
          id: row.id,
          ingredientId: row.ingredient_id ?? undefined,
          name: row.name,
          quantityDisplay: row.quantity_display,
          quantityValue:
            row.quantity_value != null ? Number(row.quantity_value) : undefined,
          unit: row.unit,
          note: row.note ?? undefined,
          order: row.order_position - 1,
        })),
        instructions: (instructionsResult.data ?? []).map((row) => ({
          id: row.id,
          stepNumber: row.step_number,
          description: row.description,
          imageUrl: row.image_url ?? undefined,
        })),
        categories: (categoriesResult.data ?? [])
          .filter((row) => row.categories != null)
          .map((row) => {
            const cat = row.categories as unknown as {
              id: string;
              name: string;
              slug: string;
            };
            return { id: cat.id, name: cat.name, slug: cat.slug };
          }),
        createdAt: new Date(recipe.created_at),
        updatedAt: new Date(recipe.updated_at),
      };
    },

    async getRecipeSummariesBySearchQuery(
      query: RecipeSearchQuery,
    ): Promise<RecipeSummary[]> {
      const resolved = await resolveSearchRecipeSummaryIds(supabase, query);
      if (resolved === "none") return [];

      let builder = supabase
        .from("recipe_summaries")
        .select("*")
        .eq("is_draft", false);

      if (resolved !== "all") {
        builder = builder.in("id", resolved);
      }

      const { data, error } = await builder.order("updated_at", {
        ascending: false,
      });

      if (error) throw error;
      if (!data) return [];

      return data.map((row) =>
        mapRecipeSummaryViewRow(row as RecipeSummaryViewRow),
      );
    },

    async getRecipeSummariesWithFavoriteBySearchQuery(
      query: RecipeSearchQuery,
    ): Promise<RecipeSummaryWithFavorite[]> {
      const resolved = await resolveSearchRecipeSummaryIds(supabase, query);
      if (resolved === "none") return [];

      let builder = supabase
        .from("recipe_summaries_with_favorite")
        .select("*")
        .eq("is_draft", false);

      if (resolved !== "all") {
        builder = builder.in("id", resolved);
      }

      const { data, error } = await builder.order("updated_at", {
        ascending: false,
      });

      if (error) throw error;
      if (!data) return [];

      return data.map((row) => {
        const r = row as RecipeSummaryWithFavoriteViewRow;
        return {
          ...mapRecipeSummaryViewRow(r),
          isFavorited: Boolean(r.is_favorited),
        };
      });
    },

    async getCategoriesForSearchFilter(): Promise<
      { slug: string; name: string }[]
    > {
      const { data, error } = await supabase
        .from("categories")
        .select("slug, name")
        .order("name");

      if (error) throw error;
      if (!data) return [];

      return data.map((row) => ({ slug: row.slug, name: row.name }));
    },
  };
}
