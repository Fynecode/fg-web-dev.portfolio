import mongoose, { Schema } from "mongoose";

import type { RefreshTokenRecord } from
    "../../../../domain/session/types/refresh-token-record.type.js";

import { SESSION_POLICY } from
    "../../../../domain/session/policies/session.policy.js";


export interface SessionRecord {
    adminId: string;
    deviceRecordId: string;
    tokens: RefreshTokenRecord[];
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
}


const refreshTokenSchema = new Schema<RefreshTokenRecord>(
    {
        hash: {
            type: String,
            required: true,
        },
        createdAt: {
            type: Date,
            required: true,
        },
        rotateAt: {
            type: Date,
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        usedAt: {
            type: Date,
            default: null,
        },
    },
    {
        _id: false,
    }
);


const sessionSchema = new Schema<SessionRecord>(
    {
        adminId: {
            type: String,
            required: true,
        },
        deviceRecordId: {
            type: String,
            required: true,
        },
        tokens: {
            type: [refreshTokenSchema],
            required: true,
            validate: {
                validator: (tokens: RefreshTokenRecord[]) =>
                    tokens.length >= 1 &&
                    tokens.length <= SESSION_POLICY.MAX_REFRESH_TOKENS,

                message: `A session must contain between 1 and ${SESSION_POLICY.MAX_REFRESH_TOKENS} refresh tokens.`,
            },
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        revokedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);


sessionSchema.index(
    { "tokens.hash": 1 },
    { unique: true }
);

sessionSchema.index(
    { adminId: 1, revokedAt: 1 }
);

sessionSchema.index(
    { adminId: 1, deviceRecordId: 1 }
);

sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);


export const SessionModel = mongoose.model<SessionRecord>(
    "Session",
    sessionSchema
);
