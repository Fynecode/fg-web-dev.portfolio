import type {
    DeviceRecord,
    DeviceRecordProps,
} from "../entities/device-record.entity.js";
import type { DeviceInfo } from "../../session/types/device-info.type.js";

export interface DeviceRecordRepository {
    create(
        data: Omit<
            DeviceRecordProps,
            "id" | "createdAt" | "updatedAt"
        >
    ): Promise<DeviceRecord>;

    findById(id: string): Promise<DeviceRecord | null>;

    findByTokenHash(
        adminId: string,
        tokenHash: string
    ): Promise<DeviceRecord | null>;

    updateDevice(
        id: string,
        data: {
            device: DeviceInfo;
            lastSeenAt: Date;
        }
    ): Promise<void>;
}