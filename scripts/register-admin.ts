import mongoose from "mongoose";

import {
    input,
    password
} from "@inquirer/prompts";

import db from "../database/db.js";

import { createAdminComposition } from
    "../composition/admin.composition.js";

import { AdminModel } from
    "../infrastructure/persistence/mongoose/admin/admin.model.js";

import { ApplicationError } from
    "../application/shared/errors/application.error.js";

import { DomainError } from
    "../domain/shared/domain.error.js";


async function main(): Promise<void> {

    try {

        const name = await input({
            message: "Admin name:",
            required: true
        });

        const email = await input({
            message: "Email address:",
            required: true
        });

        const adminPassword = await password({
            message: "Password:",
            mask: "*"
        });

        const confirmPassword = await password({
            message: "Confirm password:",
            mask: "*"
        });


        if (adminPassword !== confirmPassword) {
            console.error("Passwords do not match.");

            process.exitCode = 1;

            return;
        }


        await db();

        // Ensure the unique email index exists.
        await AdminModel.createIndexes();


        const { registerAdminUseCase } =
            createAdminComposition();


        const admin = await registerAdminUseCase.execute({
            name,
            email,
            password: adminPassword
        });


        console.log("\nAdministrator registered successfully.");

        console.table({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            role: admin.role
        });

    } catch (error: unknown) {

        if (
            error instanceof ApplicationError ||
            error instanceof DomainError
        ) {
            console.error(error.message);
        } else {
            console.error(
                "An unexpected error occurred during registration."
            );

            console.error(
                error instanceof Error
                    ? error.name
                    : "UnknownError"
            );
        }

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

}


void main();
