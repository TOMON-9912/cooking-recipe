import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { AppFrame } from "@/features/shell/components/AppFrame";
import { Header } from "@/features/shell/components/Header";
import { LoadingOverlay } from "@/features/shell/components/LoadingOverlay";

type Props = {
  children: React.ReactNode;
};

/**
 * ログイン状態を読んで、共通ヘッダーと本文を出す。
 *
 * @param props.children ページ本体
 * @returns 外枠
 */
export async function RootShell({ children }: Props) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <>
      <AppFrame header={<Header user={user} />}>{children}</AppFrame>
      <Suspense fallback={null}>
        <LoadingOverlay />
      </Suspense>
    </>
  );
}
