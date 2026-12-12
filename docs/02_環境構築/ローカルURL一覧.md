# ローカルで開く URL

起動は `npm run dev:start`、終了は `npm run dev:stop` です。Ctrl+C は Next.js と VitePress だけを止めます。手順は [環境構築](./ローカル環境構築.md) の「開発サーバーの開始と終了」にあります。

`npm run docs:dev` のサイトにだけ出します。`vitepress build` ではこのページを外すので、デプロイした `/docs` には含まれません。

鍵（Publishable、Secret、S3 のアクセスキー）は書きません。値は起動時の表示か `npx supabase status` で確認します。

## アプリとドキュメント

| 画面 | URL |
| --- | --- |
| Next.js | http://localhost:3000 |
| VitePress | http://localhost:5173/docs/ |

## Supabase

このプロジェクトの Supabase CLI（2.72）が `npx supabase start` で出すリンクです。

### Development Tools

| 名前 | URL |
| --- | --- |
| Studio | http://127.0.0.1:54323 |
| Mailpit | http://127.0.0.1:54324 |
| MCP | http://127.0.0.1:54321/mcp |

### APIs

| 名前 | URL |
| --- | --- |
| Project URL | http://127.0.0.1:54321 |
| REST | http://127.0.0.1:54321/rest/v1 |
| GraphQL | http://127.0.0.1:54321/graphql/v1 |
| Edge Functions | http://127.0.0.1:54321/functions/v1 |

### Database

| 名前 | URL |
| --- | --- |
| URL | postgresql://postgres:postgres@127.0.0.1:54322/postgres |

### Storage (S3)

| 名前 | URL |
| --- | --- |
| URL | http://127.0.0.1:54321/storage/v1/s3 |
