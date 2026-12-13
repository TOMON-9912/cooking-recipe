#!/bin/sh
set -eu

root=$(CDPATH= cd -- "$(dirname "$0")/.." && pwd)

# このリポジトリの Next.js と VitePress だけを止める。別プロジェクトのサーバーは対象にしない。
for pattern in \
  "$root/node_modules/next/dist/bin/next" \
  "$root/node_modules/vitepress/bin/vitepress"
do
  pkill -f "$pattern" || true
done

supabase stop
