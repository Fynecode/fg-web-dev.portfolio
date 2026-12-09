import { Types } from "mongoose";

import { Admin } from "../../../../domain/admin/entities/admin.js";

import type { AdminProps } from
    "../../../../domain/admin/entities/admin.js";

import { Email } from
    "../../../../domain/admin/value-objects/email.js";

import type { AdminRepository } from
    "../../../../domain/admin/repositories/admin.repository.js";

import {
    AdminModel
} from "./admin.model.js";

import type {
    AdminRecord
} from "./admin.model.js";


type AdminDocument = {
    _id: Types.ObjectId;
} & AdminRecord;


function toAdmin(document: AdminDocument): Admin {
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

export class MongooseAdminRepository implements AdminRepository {

    async findById(
        id: string
    ): Promise<Omit<AdminProps, "passwordHash"> | null> {

        const document = await AdminModel
            .findById(id)
            .lean();

        if (!document) {
            return null;
        }

        return {
            id: document._id.toString(),
            name: document.name,
            email: Email.create(document.email),
            role: document.role,
            createdAt: document.createdAt,
            updatedAt: document.updatedAt
        };
    }


    async create(
        admin: Omit<AdminProps, "id" | "createdAt" | "updatedAt">
    ): Promise<Admin> {

        const document = await AdminModel.create({
            name: admin.name,
            email: admin.email.toString(),
            passwordHash: admin.passwordHash,
            role: admin.role
        });

        return toAdmin(document.toObject());
    }


    async update(
        id: string,
        data: Pick<AdminProps, "name">
    ): Promise<Admin> {

        const document = await AdminModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    name: data.name
                }
            },
            {
                new: true,
                runValidators: true
            }
        ).lean();

        if (!document) {
            throw new Error(`Admin with ID ${id} was not found.`);
        }

        return toAdmin(document);
    }
}