# ユーザー・認証ドメイン

## 概念

- **通常ユーザー**: メールサインアップ / ログイン、`profiles` 作成
- **ゲスト**: Supabase Anonymous Sign-In。定期バッチで削除する
- **家族**: `families` / `family_members`。レシピの共有範囲に利用

## 関連

- DB: [profiles テーブル](../../06_テーブル設計/tables/profiles.md)
- ADR: [007 ゲストログイン](../../09_ADR/007-guest-login.md)
