import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createTestUser } from "@/test-utils/test-supabase";
import { createSupabaseRecipeRepository } from "@/infrastructure/recipe/recipe-repository-impl";
import { createSupabaseRecipeReadRepository } from "@/infrastructure/recipe/recipe-read-repository-impl";
import { createSupabaseFavoriteRepository } from "@/infrastructure/recipe/favorite-repository-impl";
import { createSupabaseRecipeThumbnailStorage } from "@/infrastructure/recipe/recipe-thumbnail-storage-impl";
import { getSignedImageUrl } from "@/infrastructure/storage/get-signed-image-url";
import { createRecipeUsecase } from "@/application/recipe/create-recipe-usecase";
import { getRecipeDetailUsecase } from "@/application/recipe/get-recipe-detail-usecase";
import { getRecipeSummariesUsecase } from "@/application/recipe/get-recipe-summaries-usecase";
import { searchRecipeSummaries } from "@/application/recipe/search-recipe-summaries-usecase";
import { toggleFavoriteUsecase } from "@/application/recipe/toggle-favorite-usecase";
import { updateRecipeUsecase } from "@/application/recipe/update-recipe-usecase";
import { uploadRecipeThumbnailUsecase } from "@/application/recipe/upload-recipe-thumbnail-usecase";

/** 最小の有効な 1x1 PNG バイト列 */
const TINY_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4, 0x89, 0x00, 0x00, 0x00,
  0x0a, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9c, 0x63, 0x00, 0x01, 0x00, 0x00,
  0x05, 0x00, 0x01, 0x0d, 0x0a, 0x2d, 0xb4, 0x00, 0x00, 0x00, 0x00, 0x49,
  0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);

describe("recipe usecases（実 Supabase 統合テスト）", () => {
  it("レシピ作成 → 詳細取得 → 一覧・検索 → お気に入りトグル → 更新まで一気通貫で成立する", async () => {
    const author = await createTestUser();
    const recipeRepo = createSupabaseRecipeRepository(author.supabase);
    const readRepo = createSupabaseRecipeReadRepository(author.supabase);
    const favoriteRepo = createSupabaseFavoriteRepository(
      author.supabase,
      author.userId,
    );
    const storage = createSupabaseRecipeThumbnailStorage(author.supabase);

    const uniqueKeyword = `肉じゃが${randomUUID().slice(0, 8)}`;
    const now = new Date();
    const recipeId = randomUUID();

    // 1. レシピ作成
    const created = await createRecipeUsecase(
      {
        id: recipeId,
        authorId: author.userId,
        title: `  ${uniqueKeyword}  `,
        description: "ほくほくの定番",
        servingCount: 2,
        preparationTimeMinutes: 30,
        isDraft: false,
        ingredients: [
          {
            name: "じゃがいも",
            quantityDisplay: "3個",
            quantityValue: 3,
            unit: "個",
            order: 0,
          },
        ],
        instructions: [
          {
            stepNumber: 1,
            description: "材料を切って煮込む",
          },
        ],
        categories: [],
        createdAt: now,
        updatedAt: now,
      },
      recipeRepo,
    );
    expect(created.title).toBe(uniqueKeyword);

    // 2. 詳細取得（材料・手順まで読み戻せる）
    const detail = await getRecipeDetailUsecase(recipeId, readRepo);
    expect(detail.title).toBe(uniqueKeyword);
    expect(detail.ingredients).toHaveLength(1);
    expect(detail.ingredients[0].name).toBe("じゃがいも");
    expect(detail.instructions).toHaveLength(1);
    expect(detail.instructions[0].description).toBe("材料を切って煮込む");

    // 3. お気に入りトグル ON → OFF
    const favOn = await toggleFavoriteUsecase(recipeId, favoriteRepo);
    expect(favOn).toEqual({ isFavorited: true });

    const summariesOn = await getRecipeSummariesUsecase(readRepo, favoriteRepo);
    const targetOn = summariesOn.find((r) => r.id === recipeId);
    expect(targetOn?.isFavorited).toBe(true);

    // 検索（キーワード一致 + お気に入りフラグ付き）
    const searched = await searchRecipeSummaries(
      { keyword: uniqueKeyword },
      readRepo,
    );
    expect(searched.map((r) => r.id)).toEqual([recipeId]);
    expect(searched[0].isFavorited).toBe(true);

    const favOff = await toggleFavoriteUsecase(recipeId, favoriteRepo);
    expect(favOff).toEqual({ isFavorited: false });

    // 4. レシピ更新（材料・手順が差し替わる）
    const updatedTitle = `${uniqueKeyword}・改`;
    await updateRecipeUsecase(
      {
        id: recipeId,
        actorId: author.userId,
        title: updatedTitle,
        description: "甘めに調整",
        servingCount: 4,
        preparationTimeMinutes: 40,
        isDraft: false,
        ingredients: [
          {
            name: "新じゃが",
            quantityDisplay: "4個",
            quantityValue: 4,
            unit: "個",
            order: 0,
          },
        ],
        instructions: [
          { stepNumber: 1, description: "皮をむく" },
          { stepNumber: 2, description: "落とし蓋で煮る" },
        ],
        categories: [],
      },
      readRepo,
      recipeRepo,
      storage,
    );

    const updatedDetail = await getRecipeDetailUsecase(recipeId, readRepo);
    expect(updatedDetail.title).toBe(updatedTitle);
    expect(updatedDetail.servingCount).toBe(4);
    expect(updatedDetail.ingredients.map((i) => i.name)).toEqual(["新じゃが"]);
    expect(updatedDetail.instructions).toHaveLength(2);
  });

  it("RLS により他ユーザーのレシピは参照も更新もできない", async () => {
    const author = await createTestUser();
    const stranger = await createTestUser();

    const authorRepo = createSupabaseRecipeRepository(author.supabase);
    const strangerReadRepo = createSupabaseRecipeReadRepository(
      stranger.supabase,
    );
    const strangerRepo = createSupabaseRecipeRepository(stranger.supabase);
    const strangerStorage = createSupabaseRecipeThumbnailStorage(
      stranger.supabase,
    );

    const recipeId = randomUUID();
    const now = new Date();
    await createRecipeUsecase(
      {
        id: recipeId,
        authorId: author.userId,
        title: "非公開レシピ",
        description: "",
        servingCount: 1,
        preparationTimeMinutes: 10,
        isDraft: false,
        ingredients: [],
        instructions: [],
        categories: [],
        createdAt: now,
        updatedAt: now,
      },
      authorRepo,
    );

    // 他ユーザーからの詳細取得は拒否される
    await expect(
      getRecipeDetailUsecase(recipeId, strangerReadRepo),
    ).rejects.toThrow();

    // 他ユーザーからの更新も拒否される
    await expect(
      updateRecipeUsecase(
        {
          id: recipeId,
          actorId: stranger.userId,
          title: "改ざん",
          description: "",
          servingCount: 1,
          preparationTimeMinutes: 10,
          isDraft: false,
          ingredients: [],
          instructions: [],
          categories: [],
        },
        strangerReadRepo,
        strangerRepo,
        strangerStorage,
      ),
    ).rejects.toThrow();
  });

  it("サムネイル画像を Storage へアップロードして署名 URL を発行し、レシピ更新時の差し替えで旧画像を削除できる", async () => {
    const author = await createTestUser();
    const storage = createSupabaseRecipeThumbnailStorage(author.supabase);
    const recipeRepo = createSupabaseRecipeRepository(author.supabase);
    const readRepo = createSupabaseRecipeReadRepository(author.supabase);

    // 1. 不正入力（空バイト・非対応 MIME）は Storage に触れずにエラー結果を返す
    const emptyRes = await uploadRecipeThumbnailUsecase(
      {
        authorId: author.userId,
        body: new Uint8Array(0),
        contentType: "image/png",
      },
      storage,
    );
    expect(emptyRes.success).toBe(false);

    const badMimeRes = await uploadRecipeThumbnailUsecase(
      {
        authorId: author.userId,
        body: TINY_PNG,
        contentType: "application/pdf",
      },
      storage,
    );
    expect(badMimeRes.success).toBe(false);

    // 2. 正常アップロード + 署名付き URL 発行
    const upload1 = await uploadRecipeThumbnailUsecase(
      {
        authorId: author.userId,
        body: TINY_PNG,
        contentType: "image/png",
      },
      storage,
    );
    expect(upload1.success).toBe(true);
    if (!upload1.success) return;

    const signedUrl = await getSignedImageUrl(author.supabase, upload1.path);
    expect(signedUrl).toContain("token=");

    // 3. サムネイル付きでレシピ作成 → null に更新すると旧画像が削除される
    const recipeId = randomUUID();
    const now = new Date();
    await createRecipeUsecase(
      {
        id: recipeId,
        authorId: author.userId,
        title: "画像ありレシピ",
        description: "",
        thumbnailPath: upload1.path,
        servingCount: 2,
        preparationTimeMinutes: 15,
        isDraft: false,
        ingredients: [],
        instructions: [],
        categories: [],
        createdAt: now,
        updatedAt: now,
      },
      recipeRepo,
    );

    await updateRecipeUsecase(
      {
        id: recipeId,
        actorId: author.userId,
        title: "画像を外したレシピ",
        description: "",
        thumbnailPath: null,
        servingCount: 2,
        preparationTimeMinutes: 15,
        isDraft: false,
        ingredients: [],
        instructions: [],
        categories: [],
      },
      readRepo,
      recipeRepo,
      storage,
    );

    const signedAfterDelete = await getSignedImageUrl(
      author.supabase,
      upload1.path,
    );
    expect(signedAfterDelete).toBeUndefined();
  });
});
