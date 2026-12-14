import type { Admin } from "../../../domain/admin/entities/admin.js";
import type { Email } from "../../../domain/admin/value-objects/email.js";

export interface AuthRepository {
    findByEmail(email: Email): Promise<Admin | null>;

    findById(id: string): Promise<Admin | null>;

    updateEmail(id: string, email: Email): Promise<Admin | null>;

    updatePassword(
        id: string,
        passwordHash: string
    ): Promise<Admin | null>;
}