
import type { AdminProps } from
    "../../../domain/admin/entities/admin.js";

import type { AdminOutput } from
    "../types/admin-output.type.js";


export function toAdminOutput(
    admin: Omit<AdminProps, "passwordHash">
): AdminOutput {

    return {
        id: admin.id,
        name: admin.name,
        email: admin.email.toString(),
        role: admin.role,
        createdAt: admin.createdAt,
        updatedAt: admin.updatedAt
    };

}