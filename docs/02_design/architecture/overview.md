# アーキテクチャ概要

食卓手帖は **Next.js（App Router）** 上で、**クリーンアーキテクチャ** に沿って層を分けています。

## 層の役割

| 層 | ディレクトリ | 役割 |
| --- | --- | --- |
| app | `src/app/` | page / layout / route だけ。features を呼ぶ |
| features | `src/features/` | 画面部品、Server Actions、画面入口（`*-screen.tsx`） |
| application | `src/application/` | 複数段の操作。単発の取得は置かない |
| domain | `src/domain/{recipe,family,profile,auth}/` | 型・契約・純粋な規則 |
| infrastructure | `src/infrastructure/` | Supabase・Storage の実装 |

依存は **外側 → 内側のみ**。配置の決定は [ADR 017](../../04_decisions/017-src-directory-layout.md)。図は [data-flow.md](./data-flow.md)。

## 関連ドキュメント

- [システムコンテキスト](./system-context.md) — 外部サービスとデプロイ
- [database/storage-security.md](../database/storage-security.md) — 画像 Storage のセキュリティ
- [development/eslint-clean-architecture.md](../../05_development/eslint-clean-architecture.md) — import 制限
