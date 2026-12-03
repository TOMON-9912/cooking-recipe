/**
 * ログイン中のユーザーが、環境変数で認めた開発者かどうかを判定する。
 * 環境変数が空のときは、誰も開発者にしない。
 *
 * @param userId ログイン中のユーザー ID。未ログインなら null または undefined
 * @param allowedUserId 環境変数 DEVELOPER_USER_ID の値
 * @returns 開発者として認めるとき true
 */
export function isDeveloperUser(
    userId: string | null | undefined,
    allowedUserId: string | null | undefined,
): boolean {
    const allowed = allowedUserId?.trim() ?? "";
    const id = userId?.trim() ?? "";
    if (!allowed || !id) {
        return false;
    }
    return id === allowed;
}

/**
 * ドキュメントを読んでよいかを判定する。
 * 手元の next dev では制限しない。公開した環境では、認めたアカウントだけを通す。
 *
 * @param userId ログイン中のユーザー ID。未ログインなら null または undefined
 * @param allowedUserId 環境変数 DEVELOPER_USER_ID の値
 * @param nodeEnv 実行モード。未指定なら process.env.NODE_ENV
 * @returns 本文を返してよいとき true
 */
export function canReadDeveloperDocs(
    userId: string | null | undefined,
    allowedUserId: string | null | undefined,
    nodeEnv: string | undefined = process.env.NODE_ENV,
): boolean {
    if (nodeEnv === "development") {
        return true;
    }
    return isDeveloperUser(userId, allowedUserId);
}
