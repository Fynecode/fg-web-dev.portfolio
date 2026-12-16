
export type AdminRole = "admin";


export interface Admin {

    id: string;

    name: string;

    email: string;

    role: AdminRole;

    createdAt: string;

    updatedAt: string;

}

export type AdminProfile = Pick<
    Admin,
    "name" | "email"
>;

export interface UpdateAdminInput {

    name: string;

}


export interface ChangeEmailInput {

    email: string;

    currentPassword: string;

}


export interface ChangePasswordInput {

    currentPassword: string;

    newPassword: string;

}


export interface CredentialChangeResponse {

    success: true;

    message: string;

    requiresLogin: boolean;

}

export type AdminEditTab =
    | "details"
    | "email"
    | "password";