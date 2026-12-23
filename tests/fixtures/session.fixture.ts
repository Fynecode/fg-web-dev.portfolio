import {
    Session,
    type SessionProps
} from "../../domain/session/entities/session.entity.js";

import type { RefreshTokenRecord } from
    "../../domain/session/types/refresh-token-record.type.js";


export function createRefreshTokenRecord(
    overrides: Partial<RefreshTokenRecord> = {}
): RefreshTokenRecord {

    return {

        hash: "refresh-token-hash-001",

        createdAt: new Date("2026-01-01T10:00:00Z"),

        rotateAt: new Date("2026-01-01T12:00:00Z"),

        expiresAt: new Date("2026-01-01T12:05:00Z"),

        usedAt: null,

        ...overrides

    };

}


export function createSessionProps(
    overrides: Partial<SessionProps> = {}
): SessionProps {

    return {

        id: "session-001",

        adminId: "admin-001",

        deviceRecordId: "device-001",

        tokens: [
            createRefreshTokenRecord()
        ],

        createdAt: new Date("2026-01-01T10:00:00Z"),

        updatedAt: new Date("2026-01-01T10:00:00Z"),

        expiresAt: new Date("2026-01-01T14:00:00Z"),

        revokedAt: null,

        ...overrides

    };

}


export function createSession(
    overrides: Partial<SessionProps> = {}
): Session {

    return new Session(
        createSessionProps(overrides)
    );

}