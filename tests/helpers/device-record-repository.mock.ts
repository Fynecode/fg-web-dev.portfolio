import { vi } from "vitest";

import type { DeviceRecordRepository } from
    "../../domain/security/repositories/device-record.repository.js";


export function createDeviceRecordRepositoryMock() {

    return {

        create: vi.fn<DeviceRecordRepository["create"]>(),

        findById: vi.fn<DeviceRecordRepository["findById"]>(),

        findByTokenHash:
            vi.fn<DeviceRecordRepository["findByTokenHash"]>(),

        updateDevice:
            vi.fn<DeviceRecordRepository["updateDevice"]>()
                .mockResolvedValue(undefined)

    } satisfies DeviceRecordRepository;

}