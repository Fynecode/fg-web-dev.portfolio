import type { Types } from "mongoose";

import { SESSION_POLICY } from
    "../../../../domain/session/policies/session.policy.js";

import { Session } from
    "../../../../domain/session/entities/session.entity.js";

import type {
    SessionRepository,
    NewSessionData,
    RefreshTokenRotationResult,
} from "../../../../domain/session/repositories/session.repository.js";

import type { RefreshTokenRecord } from
    "../../../../domain/session/types/refresh-token-record.type.js";

import {
    SessionModel,
    type SessionRecord,
} from "./session.model.js";


type SessionDocument = SessionRecord & {
    _id: Types.ObjectId;
};


function toDomain(document: SessionDocument): Session {
    return new Session({
        id: document._id.toString(),
        adminId: document.adminId,
        deviceRecordId: document.deviceRecordId,
        tokens: document.tokens,
        createdAt: document.createdAt,
        updatedAt: document.updatedAt,
        expiresAt: document.expiresAt,
        revokedAt: document.revokedAt,
    });
}

export class MongooseSessionRepository implements SessionRepository {

    async create(data: NewSessionData): Promise<Session> {
        const document = await SessionModel.create(data);

        return toDomain(document.toObject());
    }


    async findById(id: string): Promise<Session | null> {
        const document = await SessionModel
            .findById(id)
            .lean();

        return document ? toDomain(document) : null;
    }


    async findByTokenHash(
        hash: string
    ): Promise<Session | null> {
        const document = await SessionModel.findOne({
            "tokens.hash": hash,
        }).lean();

        return document ? toDomain(document) : null;
    }


    
    async rotateRefreshToken(
        currentTokenHash: string,
        newToken: RefreshTokenRecord
    ): Promise<RefreshTokenRotationResult> {

        const now = new Date();

        const document = await SessionModel.findOneAndUpdate(
            {
                revokedAt: null,
                expiresAt: {
                    $gt: now,
                    $gte: newToken.expiresAt,
                },

                [`tokens.${SESSION_POLICY.MAX_REFRESH_TOKENS - 1}`]: {
                    $exists: false,
                },

                tokens: {
                    $elemMatch: {
                        hash: currentTokenHash,
                        usedAt: null,
                        rotateAt: { $lte: now },
                        expiresAt: { $gt: now },
                    },
                },

                "tokens.hash": { $ne: newToken.hash },
            },
            [
                {
                    $set: {
                        tokens: {
                            $concatArrays: [
                                {
                                    $map: {
                                        input: "$tokens",
                                        as: "token",
                                        in: {
                                            $cond: [
                                                {
                                                    $eq: [
                                                        "$$token.hash",
                                                        currentTokenHash,
                                                    ],
                                                },
                                                {
                                                    $mergeObjects: [
                                                        "$$token",
                                                        { usedAt: now },
                                                    ],
                                                },
                                                "$$token",
                                            ],
                                        },
                                    },
                                },
                                { $literal: [newToken] },
                            ],
                        },
                    },
                },
            ],
            {
                new: true,
            }
        ).lean();


        if (document) {
            return {
                status: "rotated",
                session: toDomain(document),
            };
        }


        const reusedSession = await SessionModel.findOneAndUpdate(
            {
                revokedAt: null,
                expiresAt: { $gt: now },

                tokens: {
                    $elemMatch: {
                        hash: currentTokenHash,
                        usedAt: { $ne: null },
                    },
                },
            },
            {
                $set: {
                    revokedAt: now,
                },
            },
            {
                new: true,
            }
        ).lean();


        if (reusedSession) {
            return {
                status: "reuse_detected",
                sessionId: reusedSession._id.toString(),
                adminId: reusedSession.adminId,
                deviceRecordId: reusedSession.deviceRecordId,
            };
        }


        return {
            status: "invalid",
        };
    }

    async revoke(sessionId: string): Promise<void> {
        await SessionModel.updateOne(
            {
                _id: sessionId,
                revokedAt: null,
            },
            {
                $set: {
                    revokedAt: new Date(),
                },
            }
        );
    }


    async revokeAll(adminId: string): Promise<void> {
        await SessionModel.updateMany(
            {
                adminId,
                revokedAt: null,
            },
            {
                $set: {
                    revokedAt: new Date(),
                },
            }
        );
    }


    async deleteExpired(): Promise<void> {
        await SessionModel.deleteMany({
            expiresAt: {
                $lte: new Date(),
            },
        });
    }
}
