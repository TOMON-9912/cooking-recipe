import { User } from "@/domain/auth/auth-repository";

export type AuthResult =
    | { success: true; user: User }
    | { success: false; error: string };

// エイリアス
export type SignupResult = AuthResult;
export type LoginResult = AuthResult;
export type GuestLoginResult = AuthResult;