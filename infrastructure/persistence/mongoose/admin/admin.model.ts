import mongoose, { Schema } from "mongoose";

import type { AdminRole } from
    "../../../../domain/admin/entities/admin.js";

export interface AdminRecord {
    name: string;
    email: string;
    passwordHash: string;
    role: AdminRole;
    createdAt: Date;
    updatedAt: Date;
}

const adminSchema = new Schema<AdminRecord>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
        },

        passwordHash: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ["admin"],
            default: "admin",
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

adminSchema.index(
    { email: 1 },
    { unique: true }
);

export const AdminModel = mongoose.model<AdminRecord>(
    "Admin",
    adminSchema
);