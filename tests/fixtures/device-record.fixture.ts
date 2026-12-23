import {
    DeviceRecord,
    type DeviceRecordProps
} from "../../domain/security/entities/device-record.entity.js";

import type { DeviceInfo } from
    "../../domain/session/types/device-info.type.js";


export function createDeviceInfo(
    overrides: Partial<DeviceInfo> = {}
): DeviceInfo {

    return {

        name: "Desktop",

        type: "desktop",

        operatingSystem: "Windows",

        browser: "Chrome",

        userAgent: "Test User Agent",

        ...overrides

    };

}


export function createDeviceRecordProps(
    overrides: Partial<DeviceRecordProps> = {}
): DeviceRecordProps {

    return {

        id: "device-001",

        adminId: "admin-001",

        tokenHash: "device-token-hash",

        device: createDeviceInfo(),

        firstSeenAt: new Date("2026-01-01T10:00:00Z"),

        lastSeenAt: new Date("2026-01-01T10:00:00Z"),

        createdAt: new Date("2026-01-01T10:00:00Z"),

        updatedAt: new Date("2026-01-01T10:00:00Z"),

        ...overrides

    };

}


export function createDeviceRecord(
    overrides: Partial<DeviceRecordProps> = {}
): DeviceRecord {

    return DeviceRecord.create(
        createDeviceRecordProps(overrides)
    );

}