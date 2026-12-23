import { describe, it, expect } from "vitest";

import {
    PASSWORD_POLICY,
    validatePassword
} from "../../../../application/auth/policies/password.policy.js";

import { InvalidPasswordError } from
    "../../../../application/auth/errors/invalid-password.error.js";


describe("Password policy", () => {

    describe("Configuration", () => {

        it("should require at least eight characters", () => {

            expect(PASSWORD_POLICY.MIN_LENGTH).toBe(8);

        });


        it("should allow a maximum of 72 bytes", () => {

            expect(PASSWORD_POLICY.MAX_BYTES).toBe(72);

        });


        it("should prevent accidental policy mutation", () => {

            expect(Object.isFrozen(PASSWORD_POLICY))
                .toBe(true);

        });

    });


    describe("Password validation", () => {

        it.each([

            "",

            "a",

            "a".repeat(7),

            "😀".repeat(7)

        ])("should reject passwords below the minimum length", password => {

            expect(() =>

                validatePassword(password)

            ).toThrow(InvalidPasswordError);

        });


        it.each([

            "a".repeat(8),

            "a".repeat(72),

            "😀".repeat(8),

            "😀".repeat(18),

            "é".repeat(36)

        ])("should accept passwords within policy limits", password => {

            expect(() =>

                validatePassword(password)

            ).not.toThrow();

        });


        it.each([

            "a".repeat(73),

            "😀".repeat(19),

            "é".repeat(37)

        ])("should reject passwords exceeding the byte limit", password => {

            expect(() =>

                validatePassword(password)

            ).toThrow(InvalidPasswordError);

        });


        it("should accept exactly 72 UTF-8 bytes", () => {

            const password = "😀".repeat(18);

            expect(Buffer.byteLength(password, "utf8"))
                .toBe(72);

            expect(() =>

                validatePassword(password)

            ).not.toThrow();

        });


        it("should reject exactly 73 UTF-8 bytes", () => {

            const password = "😀".repeat(18) + "a";

            expect(Buffer.byteLength(password, "utf8"))
                .toBe(73);

            expect(() =>

                validatePassword(password)

            ).toThrow(InvalidPasswordError);

        });


        it("should count Unicode code points instead of UTF-16 units", () => {

            const password = "😀".repeat(4);

            expect(password.length).toBe(8);

            expect(Array.from(password).length).toBe(4);

            expect(() =>

                validatePassword(password)

            ).toThrow(InvalidPasswordError);

        });

    });

});