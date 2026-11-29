import type { Admin } from "../entities/admin.js";
import type { Email } from "../value-objects/email.js";

export interface AdminRepository {
    findById(id: string): Promise<Omit<Admin, "passwordHash"> | null>;
    findByEmail(email: Email): Promise<Omit<Admin, "passwordHash"> | null>;
    create(
        admin: Omit<Admin, "id" | "createdAt" | "updatedAt">
    ): Promise<Admin>;

    update(
        id: string,
        data: Pick<Admin, "name">
    ): Promise<void>;
}