"use client";

import { usePathname } from "next/navigation";

type Props = {
  /** アプリ共通のヘッダー */
  header: React.ReactNode;
  children: React.ReactNode;
};

/**
 * 画面の外枠。トップはランディングのヘッダーだけを使い、アプリのヘッダーは出さない。
 *
 * @param props.header アプリ共通のヘッダー
 * @param props.children ページ本体
 * @returns ヘッダーと本文
 */
export function AppFrame({ header, children }: Props) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <>
      {!isLanding && header}
      <main className={isLanding ? "flex-1" : "flex-1 pt-16"}>{children}</main>
    </>
  );
}
