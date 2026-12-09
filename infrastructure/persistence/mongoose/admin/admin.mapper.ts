import { Types } from "mongoose";

import { Admin } from
    "../../../../domain/admin/entities/admin.js";

import { Email } from
    "../../../../domain/admin/value-objects/email.js";

import type { AdminProps } from
    "../../../../domain/admin/entities/admin.js";

import type { AdminRecord } from "./admin.model.js";

export class AdminMapper {
    static toDomain(
        document: {
            _id: Types.ObjectId;
        } & AdminRecord
    ): Admin {
        const props: AdminProps = {
            id: document._id.toString(),
            name: document.name,
            email: Email.create(document.email),
            passwordHash: document.passwordHash,
            role: document.role,
            createdAt: document.createdAt,
            updatedAt: document.updatedAt,
        };

        return Admin.create(props);
    }
}