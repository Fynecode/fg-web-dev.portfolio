import { Types, mongo } from "mongoose";

import { MongooseIdMapper } from "../shared/mongoose-id.mapper.js";

import { AdminEmailAlreadyExistsError } from "../../../../application/admin/errors/admin-email-already-exists.error.js";

import { Admin, type AdminProps } from "../../../../domain/admin/entities/admin.js";

import { Email } from "../../../../domain/admin/value-objects/email.js";

import type { AdminRepository } from "../../../../domain/admin/repositories/admin.repository.js";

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
        ...MongooseIdMapper.toDomain(document),
        email: Email.create(document.email),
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
            ...MongooseIdMapper.toDomain(document),
            email: Email.create(document.email),
        };
    }


    
    async create(
        admin: Omit<AdminProps, "id" | "createdAt" | "updatedAt">
    ): Promise<Admin> {

        try {

            const document = await AdminModel.create({
                name: admin.name,
                email: admin.email.toString(),
                passwordHash: admin.passwordHash,
                role: admin.role
            });

            return toAdmin(document.toObject());

        } catch (error: unknown) {

            if (
                error instanceof mongo.MongoServerError &&
                error.code === 11000 &&
                error.keyPattern?.email === 1
            ) {
                throw new AdminEmailAlreadyExistsError();
            }

            throw error;

        }

    }

    async update(
        id: string,
        data: Pick<AdminProps, "name">
    ): Promise<Admin | null> {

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