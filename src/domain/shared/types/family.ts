import type { Family } from "@/domain/family/family";

export type CreateFamilyResult =
    | { success: true; family: Family }
    | { success: false; error: string };
