import { Suspense } from "react";
import { createClient } from "@/infrastructure/supabase/server";
import { AppFrame } from "@/presentation/shared/components/layout/AppFrame";
import { Header } from "@/presentation/shared/components/layout/Header";
import { LoadingOverlay } from "@/presentation/shared/components/layout/LoadingOverlay";

type Props = {
  children: React.ReactNode;
  onLogout: () => Promise<void>;
};

/**
 * ログイン状態を読んで、共通ヘッダーと本文を出す。
 *
 * @param props.children ページ本体
 * @param props.onLogout ログアウト処理
 * @returns 外枠
 */
export async function RootShell({ children, onLogout }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <AppFrame header={<Header user={user} onLogout={onLogout} />}>{children}</AppFrame>
      <Suspense fallback={null}>
        <LoadingOverlay />
      </Suspense>
    </>
  );
}
