import { RecipeSearchView } from "@/presentation/features/recipe/components/RecipeSearchView.client";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { searchRecipeSummaries } from "@/application/recipe/search-recipe-summaries-usecase";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";
import type { RecipeSearchQuery } from "@/domain/recipe/recipe-search-query";
import type { RecipeSummaryWithFavorite } from "@/domain/shared/types/recipe";

type Props = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

function parseSearchParams(searchParams: {
  q?: string;
  category?: string;
}): RecipeSearchQuery {
  const keyword = typeof searchParams.q === "string" ? searchParams.q : "";
  const raw =
    typeof searchParams.category === "string"
      ? searchParams.category.trim()
      : "";
  const categorySlug = raw.length > 0 ? raw : undefined;
  return { keyword, categorySlug };
}

export async function RecipeSearchContainer({ searchParams }: Props) {
  const sp = await searchParams;
  const query = parseSearchParams(sp);

  let categoryOptions: { slug: string; name: string }[];
  let recipesWithUrls: RecipeSummaryWithFavorite[];

  try {
    const { supabase } = await createAuthedClient();
    const recipeReadRepo = createSupabaseRecipeReadRepository(supabase);

    const [categories, recipes] = await Promise.all([
      recipeReadRepo.getCategoriesForSearchFilter(),
      searchRecipeSummaries(query, recipeReadRepo),
    ]);

    categoryOptions = categories;
    recipesWithUrls = await Promise.all(
      recipes.map(async (recipe) => ({
        ...recipe,
        thumbnailUrl: recipe.thumbnailPath
          ? await getSignedImageUrl(supabase, recipe.thumbnailPath)
          : undefined,
      })),
    );
  } catch {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-md">
          <p className="text-gray-700 text-lg">検索に失敗しました</p>
          <p className="text-sm text-gray-500">
            しばらくしてからもう一度お試しください
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-5xl mx-auto px-4 py-8">
        <RecipeSearchView
          recipes={recipesWithUrls}
          initialKeyword={query.keyword}
          initialCategorySlug={query.categorySlug}
          categoryOptions={categoryOptions}
        />
      </div>
    </div>
  );
}
