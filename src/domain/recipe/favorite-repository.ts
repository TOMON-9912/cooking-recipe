export interface FavoriteRepository {
  getFavoriteRecipeIds(): Promise<string[]>;
  addFavorite(recipeId: string): Promise<void>;
  removeFavorite(recipeId: string): Promise<void>;
}
