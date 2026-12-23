import { describe, it, expect } from "vitest";

import { SESSION_POLICY } from
    "../../../../domain/session/policies/session.policy.js";


describe("SESSION_POLICY", () => {

    const MINUTE = 60 * 1000;

    const HOUR = 60 * MINUTE;


    it("should enforce a four-hour session lifetime", () => {

        expect(
            SESSION_POLICY.SESSION_LIFETIME_MS
        ).toBe(4 * HOUR);

    });


    it("should enforce a thirty-minute access token lifetime", () => {

        expect(
            SESSION_POLICY.ACCESS_TOKEN_LIFETIME_MS
        ).toBe(30 * MINUTE);

    });


    it("should enforce a two-hour refresh token lifetime", () => {

        expect(
            SESSION_POLICY.REFRESH_TOKEN_LIFETIME_MS
        ).toBe(2 * HOUR);

    });


    it("should allow a five-minute rotation window", () => {

        expect(
            SESSION_POLICY.REFRESH_TOKEN_ROTATION_WINDOW_MS
        ).toBe(5 * MINUTE);

    });


    it("should limit sessions to two refresh token records", () => {

        expect(
            SESSION_POLICY.MAX_REFRESH_TOKENS
        ).toBe(2);

    });


    it("should prevent accidental policy mutation", () => {

        expect(
            Object.isFrozen(SESSION_POLICY)
        ).toBe(true);

    });

});