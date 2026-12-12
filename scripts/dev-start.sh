#!/bin/sh
set -eu

# Ctrl+C では、このシェルと子プロセスだけ止める。Supabase のコンテナは残す。
trap 'trap - INT TERM; kill 0' INT TERM

supabase start
npm run dev &
npm run docs:dev &
wait
