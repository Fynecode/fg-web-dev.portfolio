import mongoose, { Schema } from "mongoose";

import type { DeviceInfo } from
    "../../../../domain/session/types/device-info.type.js";

export interface DeviceRecordRecord {
    adminId: string;
    tokenHash: string;
    device: DeviceInfo;
    firstSeenAt: Date;
    lastSeenAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const deviceInfoSchema = new Schema<DeviceInfo>(
    {
        name: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            required: true,
        },
        operatingSystem: {
            type: String,
            required: true,
        },
        browser: {
            type: String,
            required: true,
        },
        userAgent: {
            type: String,
            required: true,
        },
    },
    { _id: false }
);

const deviceRecordSchema = new Schema<DeviceRecordRecord>(
    {
        adminId: {
            type: String,
            required: true,
        },
        tokenHash: {
            type: String,
            required: true,
        },
        device: {
            type: deviceInfoSchema,
            required: true,
        },
        firstSeenAt: {
            type: Date,
            required: true,
        },
        lastSeenAt: {
            type: Date,
            required: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

deviceRecordSchema.index(
    { adminId: 1, tokenHash: 1 },
    { unique: true }
);

export const DeviceRecordModel =
    mongoose.model<DeviceRecordRecord>(
        "DeviceRecord",
        deviceRecordSchema
    );