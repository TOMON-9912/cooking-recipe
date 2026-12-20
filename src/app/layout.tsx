import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Serif_JP, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { RootShell } from "@/presentation/shared/components/layout/RootShell";
import { logoutAction } from "@/presentation/features/auth/actions/logout.action";
import { APP_NAME, APP_TAGLINE } from "@/presentation/shared/constants/app";
import { Toaster } from "@/presentation/shared/components/ui/sonner.client";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const zenMaru = Zen_Maru_Gothic({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: `${APP_NAME} - ${APP_TAGLINE}`,
  description:
    "紙のメモや写真に散らばったレシピを、家族みんなで使える形にまとめる、家族専用のレシピ帳です",
};

/**
 * 全画面の共通レイアウト。
 *
 * @param props.children ページ本体
 * @returns html
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="jp">
      <body
        className={`${zenMaru.className} ${geistSans.variable} ${geistMono.variable} ${notoSerifJP.variable} antialiased bg-amber-50/60 text-stone-700 min-h-screen flex flex-col`}
      >
        <RootShell onLogout={logoutAction}>{children}</RootShell>
        <Toaster />
      </body>
    </html>
  );
}
