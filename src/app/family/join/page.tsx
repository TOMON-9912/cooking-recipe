import { FamilyJoinContainer } from "@/presentation/features/family/containers/FamilyJoinContainer";

type Props = {
  searchParams: Promise<{ invite?: string }>;
};

/**
 * 自分宛ての招待を承認する画面。
 *
 * @param props 事前に選んだ招待
 * @returns 参加画面
 */
export default function FamilyJoinPage({ searchParams }: Props) {
  return <FamilyJoinContainer searchParams={searchParams} />;
}
