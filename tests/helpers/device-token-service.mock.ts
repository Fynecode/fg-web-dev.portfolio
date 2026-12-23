import { vi } from "vitest";

import type { DeviceTokenService } from
    "../../application/security/ports/device-token-service.js";


export function createDeviceTokenServiceMock() {

    return {

        generate: vi.fn<DeviceTokenService["generate"]>(),

        hash: vi.fn<DeviceTokenService["hash"]>()

    } satisfies DeviceTokenService;

}