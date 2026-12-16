
import type { Admin } from
    "../admin/admin.types";


export interface LoginInput {

    email: string;

    password: string;

}


export interface LoginResponse {

    admin: Admin;

}


export type AuthStatus =
    | "uninitialized"
    | "initializing"
    | "authenticated"
    | "unauthenticated"
    | "unavailable";
