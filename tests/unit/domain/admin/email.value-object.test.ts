import { describe, it, expect } from "vitest";

import { Email } from
    "../../../../domain/admin/value-objects/email.js";


describe("Email", () => {

    describe("Creation", () => {

        it.each([
            "admin@example.com",
            "admin.name@example.com",
            "admin+test@example.com",
            "admin@mail.example.com"
        ])("should accept a valid email: %s", value => {

            const email = Email.create(value);

            expect(email.toString()).toBe(value);

        });


        it("should normalize email casing", () => {

            const email = Email.create(
                "ADMIN@EXAMPLE.COM"
            );

            expect(email.toString()).toBe(
                "admin@example.com"
            );

        });


        it("should remove surrounding whitespace", () => {

            const email = Email.create(
                "  admin@example.com  "
            );

            expect(email.toString()).toBe(
                "admin@example.com"
            );

        });


        it.each([
            "",
            "   ",
            "admin",
            "admin@",
            "@example.com",
            "admin@example",
            "admin name@example.com",
            "admin@@example.com",
            "admin@example .com"
        ])("should reject an invalid email: %s", value => {

            expect(() =>
                Email.create(value)
            ).toThrow("Invalid email address");

        });


        it("should accept an email of 254 characters", () => {

            const value =
                "a".repeat(64) + "@" +
                "b".repeat(63) + "." +
                "c".repeat(63) + "." +
                "d".repeat(57) + ".com";

            expect(value.length).toBe(254);

            expect(() =>
                Email.create(value)
            ).not.toThrow();

        });


        it("should reject emails exceeding 254 characters", () => {

            const value =
                "a".repeat(64) + "@" +
                "b".repeat(63) + "." +
                "c".repeat(63) + "." +
                "d".repeat(58) + ".com";

            expect(value.length).toBe(255);

            expect(() =>
                Email.create(value)
            ).toThrow("Invalid email address");

        });

    });


    describe("Equality", () => {

        it("should consider identical emails equal", () => {

            const first = Email.create(
                "admin@example.com"
            );

            const second = Email.create(
                "admin@example.com"
            );

            expect(first.equals(second)).toBe(true);

        });


        it("should compare normalized email values", () => {

            const first = Email.create(
                "ADMIN@EXAMPLE.COM"
            );

            const second = Email.create(
                "  admin@example.com  "
            );

            expect(first.equals(second)).toBe(true);

        });


        it("should distinguish different email addresses", () => {

            const first = Email.create(
                "admin@example.com"
            );

            const second = Email.create(
                "other@example.com"
            );

            expect(first.equals(second)).toBe(false);

        });

    });

});