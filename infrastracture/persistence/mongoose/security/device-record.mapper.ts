import { Types } from "mongoose";

import { DeviceRecord } from
    "../../../../domain/security/entities/device-record.entity.js";

import type { DeviceRecordProps } from
    "../../../../domain/security/entities/device-record.entity.js";

import type { DeviceRecordRecord } from "./device-record.model.js";

export class DeviceRecordMapper {
    static toDomain(
        document: { _id: Types.ObjectId } & DeviceRecordRecord
    ): DeviceRecord {
        const props: DeviceRecordProps = {
            id: document._id.toString(),
            adminId: document.adminId,
            tokenHash: document.tokenHash,
            device: document.device,
            firstSeenAt: document.firstSeenAt,
            lastSeenAt: document.lastSeenAt,
            createdAt: document.createdAt,
            updatedAt: document.updatedAt,
        };

        return new DeviceRecord(props);
    }
}