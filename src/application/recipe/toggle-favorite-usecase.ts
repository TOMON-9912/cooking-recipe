import type { FavoriteRepository } from "@/domain/recipe/favorite-repository";

export type ToggleFavoriteResult = {
  isFavorited: boolean;
};

export const toggleFavoriteUsecase = async (
  recipeId: string,
  favoriteRepo: FavoriteRepository,
): Promise<ToggleFavoriteResult> => {
  const favoriteIds = await favoriteRepo.getFavoriteRecipeIds();
  const currentlyFavorited = favoriteIds.includes(recipeId);

  if (currentlyFavorited) {
    await favoriteRepo.removeFavorite(recipeId);
    return { isFavorited: false };
  }

  await favoriteRepo.addFavorite(recipeId);
  return { isFavorited: true };
};
