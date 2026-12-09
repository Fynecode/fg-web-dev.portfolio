import { Types } from "mongoose";

import { Admin } from "../../../../domain/admin/entities/admin.js";
import { Email } from "../../../../domain/admin/value-objects/email.js";

import type { AuthRepository } from
    "../../../../application/auth/ports/auth.repository.js";

import type { AdminRecord } from "./admin.model.js";

import { AdminModel } from "./admin.model.js";


type AdminDocument = {
    _id: Types.ObjectId;
} & AdminRecord;


function toDomain(document: AdminDocument): Admin {
    return Admin.create({
        id: document._id.toString(),
        name: document.name,
        email: Email.create(document.email),
        passwordHash: document.passwordHash,
        role: document.role,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt
    });
}

export class MongooseAuthRepository implements AuthRepository {

    async findByEmail(email: Email): Promise<Admin | null> {
        const document = await AdminModel
            .findOne({ email: email.toString() })
            .lean();

        if (!document) {
            return null;
        }

        return toDomain(document);
    }


    async updateEmail(
        id: string,
        email: Email
    ): Promise<Admin | null> {

        const document = await AdminModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    email: email.toString()
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).lean();

        if (!document) {
            return null;
        }

        return toDomain(document);
    }


    async updatePassword(
        id: string,
        passwordHash: string
    ): Promise<Admin | null> {

        const document = await AdminModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    passwordHash
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).lean();

        if (!document) {
            return null;
        }

        return toDomain(document);
    }
}