import {
    Admin,
    type AdminProps
} from "../../domain/admin/entities/admin.js";

import { Email } from
    "../../domain/admin/value-objects/email.js";


export function createAdminProps(
    overrides: Partial<AdminProps> = {}
): AdminProps {

    return {
        id: "admin-001",
        name: "Test Administrator",
        email: Email.create("admin@example.com"),
        passwordHash: "test-password-hash",
        role: "admin",
        createdAt: new Date("2026-01-01T10:00:00Z"),
        updatedAt: new Date("2026-01-01T10:00:00Z"),
        ...overrides
    };

}


export function createAdmin(
    overrides: Partial<AdminProps> = {}
): Admin {

    return Admin.create(
        createAdminProps(overrides)
    );

}