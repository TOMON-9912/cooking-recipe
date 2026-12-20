import { validateFamilyName, type Family } from "@/domain/family/family";
import type {
    CreateFamilyInput,
    FamilyRepository,
} from "@/domain/family/family-repository";

/**
 * 家族名を整え、家族を1件作成する。
 * @param input 作成入力
 * @param familyRepo 家族リポジトリ
 * @returns 作成された家族グループ
 */
export const createFamilyUsecase = async (
    input: CreateFamilyInput,
    familyRepo: FamilyRepository,
): Promise<Family> => {
    const trimmedName = validateFamilyName(input.name);
    return familyRepo.create({ name: trimmedName });
};
