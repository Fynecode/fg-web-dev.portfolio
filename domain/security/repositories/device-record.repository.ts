import type { DeviceRecord, DeviceRecordProps, } from "../entities/device-record.entity.js";
import type { DeviceInfo } from "../../session/types/device-info.type.js";

export interface DeviceRecordRepository {
    create(
        data: Omit<DeviceRecordProps, "id" | "createdAt" | "updatedAt">
    ): Promise<DeviceRecord>;

    findById(id: string): Promise<DeviceRecord | null>;

    findByDeviceId(
        adminId: string,
        deviceId: string
    ): Promise<DeviceRecord | null>;

    updateLastSeen(id: string, lastSeenAt: Date): Promise<void>;

    updateDeviceInfo(id: string, device: DeviceInfo): Promise<void>;
}