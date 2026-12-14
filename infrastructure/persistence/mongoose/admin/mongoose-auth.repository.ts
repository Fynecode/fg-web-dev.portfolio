import { Types, mongo } from "mongoose";

import { MongooseIdMapper } from "../shared/mongoose-id.mapper.js";

import { Admin } from "../../../../domain/admin/entities/admin.js";
import { Email } from "../../../../domain/admin/value-objects/email.js";

import { AdminEmailAlreadyExistsError } from
    "../../../../application/admin/errors/admin-email-already-exists.error.js";

import type { AuthRepository } from
    "../../../../application/auth/ports/auth.repository.js";

import { AdminModel, type AdminRecord } from "./admin.model.js";

type AdminDocument = {
    _id: Types.ObjectId;
} & AdminRecord;


function toDomain(document: AdminDocument): Admin {
    return Admin.create({
        ...MongooseIdMapper.toDomain(document),
        email: Email.create(document.email),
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


    async findById(id: string): Promise<Admin | null> {

        const document = await AdminModel
            .findById(id)
            .lean();


        return document
            ? toDomain(document)
            : null;

    }


    async updateEmail(
        id: string,
        email: Email
    ): Promise<Admin | null> {

        try {

            const document = await AdminModel
                .findByIdAndUpdate(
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
                )
                .lean();


            return document
                ? toDomain(document)
                : null;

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