"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { User } from "@supabase/supabase-js";
import { ChefHat, Menu } from "lucide-react";
import { APP_NAME } from "@/presentation/shared/constants/app";
import { cn } from "@/presentation/shared/utils/cn";

type Props = {
  user: User | null;
  onLogout: () => Promise<void>;
};

const NAV_ITEMS = [
  { href: "/top", label: "ホーム" },
  { href: "/recipe/search", label: "レシピ検索" },
  { href: "/recipe/new", label: "レシピ登録" },
  { href: "/family", label: "家族管理" },
] as const;

/**
 * いま開いている画面に対応するナビかを返す。
 *
 * @param pathname 現在のパス
 * @param href ナビのリンク先
 * @returns 対応する画面なら true
 */
function isCurrentNav(pathname: string, href: string): boolean {
  if (href === "/top") return pathname === "/top";
  if (href === "/recipe/new") return pathname === "/recipe/new";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * アプリ共通のヘッダー。ログイン後は狭い幅で横からメニューを開く。
 *
 * @param props.user ログイン中のユーザー。未ログインなら null
 * @returns ヘッダー
 */
export function Header({ user, onLogout }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await onLogout();
      setOpen(false);
      router.push("/login");
      router.refresh();
    });
  };

  return (
    <header className="sticky top-0 z-50 bg-amber-50/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-8">
        <div className="flex min-w-0 items-center gap-2 md:gap-4">
          <Link
            href={user ? "/top" : "/"}
            className="flex shrink-0 items-center gap-2 text-lg font-black text-stone-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
              <ChefHat className="h-5 w-5" />
            </span>
            {APP_NAME}
          </Link>
          {user && (
            <nav className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-bold",
                    isCurrentNav(pathname, item.href)
                      ? "bg-white text-emerald-800"
                      : "text-stone-600",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isPending}
                className="hidden h-10 items-center rounded-full px-3 text-sm font-bold text-stone-600 md:inline-flex disabled:opacity-50"
              >
                {isPending ? "ログアウト中..." : "ログアウト"}
              </button>
              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-800 md:hidden"
                aria-label="メニュー"
                aria-expanded={open}
                onClick={() => setOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
            </>
          ) : pathname === "/login" ? (
            <Link
              href="/signup"
              className="inline-flex h-10 items-center rounded-full border-2 border-emerald-600 bg-white px-4 text-sm font-bold text-emerald-800"
            >
              会員登録
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-full border-2 border-stone-300 bg-white px-4 text-sm font-bold text-stone-800"
            >
              ログイン
            </Link>
          )}
        </div>
      </div>
      {user && open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-stone-900/30 md:hidden"
            aria-label="閉じる"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 z-50 flex w-72 flex-col bg-amber-50 px-6 py-8 shadow-xl md:hidden">
            <div className="flex items-center justify-between">
              <p className="text-lg font-black text-stone-900">メニュー</p>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full px-3 text-sm font-bold text-stone-600"
                onClick={() => setOpen(false)}
              >
                閉じる
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-2 text-base font-bold">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-2xl px-4 py-3",
                    isCurrentNav(pathname, item.href)
                      ? "bg-white text-emerald-800"
                      : "text-stone-700",
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isPending}
              className="mt-8 h-12 rounded-full border border-stone-300 text-sm font-bold text-stone-700 disabled:opacity-50"
            >
              {isPending ? "ログアウト中..." : "ログアウト"}
            </button>
          </aside>
        </>
      )}
    </header>
  );
}
