
import { apiClient } from "@/api/api-client";

import type { ApiSuccessResponse } from
    "@/api/api-response.types";

import type {
    Admin,
    UpdateAdminInput,
    ChangeEmailInput,
    ChangePasswordInput,
    CredentialChangeResponse
} from "./admin.types";


export class AdminService {

    private readonly basePath = "/api/admin/me";


    async getMe(): Promise<Admin> {

        const response =
            await apiClient.get<ApiSuccessResponse<Admin>>(
                this.basePath
            );

        return response.data;

    }


    async updateMe(
        input: UpdateAdminInput
    ): Promise<Admin> {

        const response =
            await apiClient.patch<ApiSuccessResponse<Admin>>(
                this.basePath,
                input
            );

        return response.data;

    }


    async changeEmail(
        input: ChangeEmailInput
    ): Promise<CredentialChangeResponse> {

        return apiClient.patch<CredentialChangeResponse>(
            `${this.basePath}/email`,
            input
        );

    }


    async changePassword(
        input: ChangePasswordInput
    ): Promise<CredentialChangeResponse> {

        return apiClient.patch<CredentialChangeResponse>(
            `${this.basePath}/password`,
            input
        );

    }

}


export const adminService = new AdminService();