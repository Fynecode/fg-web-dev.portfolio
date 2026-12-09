import UAParser from "ua-parser-js";

import type { DeviceInfo } from
    "../../../domain/session/types/device-info.type.js";

const MAX_USER_AGENT_LENGTH = 500;

export function parseDeviceInfo(
    userAgent?: string
): DeviceInfo {

    const normalizedUserAgent = (userAgent ?? "")
        .trim()
        .slice(0, MAX_USER_AGENT_LENGTH);

    const parser = new UAParser(normalizedUserAgent);

    const result = parser.getResult();

    const { device, os, browser } = result;

    const deviceName = [
        device.vendor,
        device.model,
    ]
        .filter(Boolean)
        .join(" ");

    const operatingSystem = [
        os.name,
        os.version,
    ]
        .filter(Boolean)
        .join(" ");

    const browserName = [
        browser.name,
        browser.version,
    ]
        .filter(Boolean)
        .join(" ");

    const deviceType = device.type ??
        (
            os.name &&
            ["Windows", "Mac OS", "Linux", "Ubuntu", "Chromium OS"]
                .includes(os.name)
                ? "desktop"
                : "unknown"
        );

    return {
        name: deviceName ||
            (
                deviceType === "desktop"
                    ? `${os.name ?? "Unknown"} Desktop`
                    : "Unknown Device"
            ),

        type: deviceType,
        operatingSystem: operatingSystem || "Unknown",
        browser: browserName || "Unknown",
        userAgent: normalizedUserAgent,
    };
}