import { describe, it, expect } from "vitest";

import { Admin } from
    "../../../../domain/admin/entities/admin.js";

import { InvalidAdminError } from
    "../../../../domain/admin/errors/invalid-admin.error.js";

import {
    createAdmin,
    createAdminProps
} from "../../../fixtures/admin.fixture.js";


describe("Admin", () => {

    it("should create a valid admin", () => {

        const props = createAdminProps();

        const admin = Admin.create(props);

        expect(admin.id).toBe(props.id);
        expect(admin.name).toBe(props.name);
        expect(admin.email.equals(props.email)).toBe(true);
        expect(admin.passwordHash).toBe(props.passwordHash);
        expect(admin.role).toBe("admin");
        expect(admin.createdAt).toEqual(props.createdAt);
        expect(admin.updatedAt).toEqual(props.updatedAt);

    });


    it.each([
        "",
        "   ",
        "\t",
        "\n"
    ])("should reject a blank admin name", name => {

        expect(() =>
            createAdmin({ name })
        ).toThrow(InvalidAdminError);

    });


    it("should accept a valid admin name", () => {

        expect(() =>
            Admin.validateName("Test Administrator")
        ).not.toThrow();

    });


    it("should preserve the supplied admin name", () => {

        const admin = createAdmin({
            name: "  Test Administrator  "
        });

        expect(admin.name).toBe(
            "  Test Administrator  "
        );

    });

});