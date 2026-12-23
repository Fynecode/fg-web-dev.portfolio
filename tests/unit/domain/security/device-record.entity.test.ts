import { describe, it, expect } from "vitest";

import {
    DeviceRecord,
    type DeviceRecordProps
} from "../../../../domain/security/entities/device-record.entity.js";


describe("DeviceRecord", () => {

    it("should create a valid device record", () => {

        const props: DeviceRecordProps = {

            id: "device-001",

            adminId: "admin-001",

            tokenHash: "device-token-hash",

            device: {
                name: "Desktop",
                type: "desktop",
                operatingSystem: "Windows",
                browser: "Chrome",
                userAgent: "Test User Agent"
            },

            firstSeenAt: new Date("2026-01-01T10:00:00Z"),

            lastSeenAt: new Date("2026-01-02T10:00:00Z"),

            createdAt: new Date("2026-01-01T10:00:00Z"),

            updatedAt: new Date("2026-01-02T10:00:00Z")

        };

        const record = DeviceRecord.create(props);

        expect(record.id).toBe(props.id);

        expect(record.adminId).toBe(props.adminId);

        expect(record.tokenHash).toBe(props.tokenHash);

        expect(record.device).toEqual(props.device);

        expect(record.firstSeenAt).toEqual(props.firstSeenAt);

        expect(record.lastSeenAt).toEqual(props.lastSeenAt);

        expect(record.createdAt).toEqual(props.createdAt);

        expect(record.updatedAt).toEqual(props.updatedAt);

    });

});