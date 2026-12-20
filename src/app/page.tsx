import { GuestLoginButton } from "@/presentation/features/auth/components/guest-login-button.client";
import { LandingView } from "@/presentation/features/landing/components/LandingView";

/**
 * 公開トップ。ヘッダーはランディング側のものを使う。
 *
 * @returns ランディングページ
 */
export default function Home() {
  return (
    <LandingView
      guestLoginButton={
        <GuestLoginButton
          showIcon={false}
          buttonClassName="inline-flex h-16 items-center justify-center rounded-full border-2 border-emerald-600/30 bg-white px-10 text-xl font-bold text-emerald-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
        />
      }
    />
  );
}
