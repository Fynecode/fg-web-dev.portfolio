import { describe, it, expect } from "vitest";

import { Session } from
    "../../../../domain/session/entities/session.entity.js";

import {
    createSession,
    createSessionProps,
    createRefreshTokenRecord
} from "../../../fixtures/session.fixture.js";


describe("Session", () => {

    describe("Creation", () => {

        it("should represent a valid session", () => {

            const props = createSessionProps();

            const session = new Session(props);

            expect(session.id).toBe(props.id);

            expect(session.adminId).toBe(props.adminId);

            expect(session.deviceRecordId).toBe(
                props.deviceRecordId
            );

            expect(session.tokens).toEqual(props.tokens);

            expect(session.createdAt).toEqual(
                props.createdAt
            );

            expect(session.updatedAt).toEqual(
                props.updatedAt
            );

            expect(session.expiresAt).toEqual(
                props.expiresAt
            );

            expect(session.revokedAt).toBeNull();

        });

    });


    describe("Expiration", () => {

        it("should not expire before its expiration time", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T13:59:59.999Z"
            );

            expect(session.isExpired(now)).toBe(false);

        });


        it("should expire at its exact expiration time", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T14:00:00Z"
            );

            expect(session.isExpired(now)).toBe(true);

        });


        it("should expire after its expiration time", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T14:00:00.001Z"
            );

            expect(session.isExpired(now)).toBe(true);

        });

    });


    describe("Revocation", () => {

        it("should identify an unrevoked session", () => {

            const session = createSession();

            expect(session.isRevoked()).toBe(false);

        });


        it("should identify a revoked session", () => {

            const session = createSession({

                revokedAt: new Date(
                    "2026-01-01T11:00:00Z"
                )

            });

            expect(session.isRevoked()).toBe(true);

        });

    });


    describe("Session activity", () => {

        it("should identify an active session", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T11:00:00Z"
            );

            expect(session.isActive(now)).toBe(true);

        });


        it("should reject an expired session", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T14:00:00Z"
            );

            expect(session.isActive(now)).toBe(false);

        });


        it("should reject a revoked session", () => {

            const session = createSession({

                revokedAt: new Date(
                    "2026-01-01T10:30:00Z"
                )

            });

            const now = new Date(
                "2026-01-01T11:00:00Z"
            );

            expect(session.isActive(now)).toBe(false);

        });

    });


    describe("Refresh token lookup", () => {

        it("should find a refresh token by its hash", () => {

            const token = createRefreshTokenRecord();

            const session = createSession({
                tokens: [token]
            });

            expect(
                session.findRefreshToken(token.hash)
            ).toEqual(token);

        });


        it("should return null for an unknown token", () => {

            const session = createSession();

            expect(
                session.findRefreshToken("unknown-hash")
            ).toBeNull();

        });


        it("should find a previously used refresh token", () => {

            const token = createRefreshTokenRecord({

                usedAt: new Date(
                    "2026-01-01T12:00:00Z"
                )

            });

            const session = createSession({
                tokens: [token]
            });

            expect(
                session.findRefreshToken(token.hash)
            ).toEqual(token);

        });

    });


    describe("Refresh token rotation eligibility", () => {

        it("should allow rotation below the token limit", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.canRotateRefreshToken(now)
            ).toBe(true);

        });


        it("should prevent rotation at the token limit", () => {

            const session = createSession({

                tokens: [

                    createRefreshTokenRecord(),

                    createRefreshTokenRecord({
                        hash: "refresh-token-hash-002"
                    })

                ]

            });

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.canRotateRefreshToken(now)
            ).toBe(false);

        });


        it("should prevent rotation for expired sessions", () => {

            const session = createSession();

            const now = new Date(
                "2026-01-01T14:00:00Z"
            );

            expect(
                session.canRotateRefreshToken(now)
            ).toBe(false);

        });


        it("should prevent rotation for revoked sessions", () => {

            const session = createSession({

                revokedAt: new Date(
                    "2026-01-01T11:00:00Z"
                )

            });

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.canRotateRefreshToken(now)
            ).toBe(false);

        });

    });


    describe("Refresh token rotation timing", () => {

        it.each([

            [
                "before the rotation threshold",
                "2026-01-01T11:59:59.999Z",
                false
            ],

            [
                "at the rotation threshold",
                "2026-01-01T12:00:00Z",
                true
            ],

            [
                "during the rotation window",
                "2026-01-01T12:02:00Z",
                true
            ],

            [
                "immediately before token expiration",
                "2026-01-01T12:04:59.999Z",
                true
            ],

            [
                "at token expiration",
                "2026-01-01T12:05:00Z",
                false
            ],

            [
                "after token expiration",
                "2026-01-01T12:05:00.001Z",
                false
            ]

        ])("should evaluate rotation %s", (
            _description,
            timestamp,
            expected
        ) => {

            const token = createRefreshTokenRecord();

            const session = createSession({
                tokens: [token]
            });

            expect(
                session.shouldRotateRefreshToken(
                    token,
                    new Date(timestamp)
                )
            ).toBe(expected);

        });


        it("should prevent rotation of a used token", () => {

            const token = createRefreshTokenRecord({

                usedAt: new Date(
                    "2026-01-01T12:00:00Z"
                )

            });

            const session = createSession({
                tokens: [token]
            });

            const now = new Date(
                "2026-01-01T12:01:00Z"
            );

            expect(
                session.shouldRotateRefreshToken(
                    token,
                    now
                )
            ).toBe(false);

        });


        it("should prevent rotation when the limit is reached", () => {

            const token = createRefreshTokenRecord();

            const session = createSession({

                tokens: [

                    token,

                    createRefreshTokenRecord({
                        hash: "refresh-token-hash-002"
                    })

                ]

            });

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.shouldRotateRefreshToken(
                    token,
                    now
                )
            ).toBe(false);

        });


        it("should prevent rotation for a revoked session", () => {

            const token = createRefreshTokenRecord();

            const session = createSession({

                tokens: [token],

                revokedAt: new Date(
                    "2026-01-01T11:00:00Z"
                )

            });

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.shouldRotateRefreshToken(
                    token,
                    now
                )
            ).toBe(false);

        });


        it("should prevent rotation for an expired session", () => {

            const token = createRefreshTokenRecord();

            const session = createSession({

                tokens: [token],

                expiresAt: new Date(
                    "2026-01-01T12:00:00Z"
                )

            });

            const now = new Date(
                "2026-01-01T12:00:00Z"
            );

            expect(
                session.shouldRotateRefreshToken(
                    token,
                    now
                )
            ).toBe(false);

        });

    });

});