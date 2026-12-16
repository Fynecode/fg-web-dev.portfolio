
import { apiClient } from "@/api/api-client";

import type {
    LoginInput,
    LoginResponse
} from "./auth.types";

import type { Admin } from
    "../admin/admin.types";


export class AuthService {

    private readonly basePath = "/api/auth";


    async login(input: LoginInput): Promise<Admin> {

        const response =
            await apiClient.post<LoginResponse>(
                `${this.basePath}/login`,
                input,
                {
                    retryOnUnauthenticated: false
                }
            );

        return response.admin;

    }


    async logout(): Promise<void> {

        await apiClient.post<void>(
            `${this.basePath}/logout`,
            undefined,
            {
                retryOnUnauthenticated: false
            }
        );

    }

}


export const authService = new AuthService();