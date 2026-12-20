import { validateProfileInput, type Profile } from "@/domain/profile/profile";
import type {
    CreateProfileInput,
    ProfileRepository,
} from "@/domain/profile/profile-repository";

/**
 * プロフィールを新規作成する
 * @param input 作成入力
 * @param profileRepo プロフィールリポジトリ
 * @returns 作成されたプロフィール
 */
export const createProfileUsecase = async (
    input: CreateProfileInput,
    profileRepo: ProfileRepository,
): Promise<Profile> => {
    const validated = validateProfileInput({
        displayName: input.displayName,
        avatarIcon: input.avatarIcon,
    });

    const existingProfile = await profileRepo.findByUserId(input.userId);
    if (existingProfile !== null) {
        throw new Error("PROFILE_ALREADY_EXISTS");
    }

    return profileRepo.create({
        userId: input.userId,
        displayName: validated.displayName,
        avatarIcon: validated.avatarIcon,
    });
};
