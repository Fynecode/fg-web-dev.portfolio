import type { Admin, AdminProps } from "../entities/admin.js";

export interface AdminRepository {

    findById(id: string): Promise<Omit<AdminProps, "passwordHash"> | null>;

    create(
        admin: Omit<AdminProps, "id" | "createdAt" | "updatedAt">
    ): Promise<Admin>;

    update(
        id: string,
        data: Pick<AdminProps, "name">
    ): Promise<Admin | null>;
}