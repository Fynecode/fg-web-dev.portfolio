import type { DeviceRecordRepository } from
    "../../../../domain/security/repositories/device-record.repository.js";

import { MongooseIdMapper } from "../shared/mongoose-id.mapper.js";

import type { DeviceInfo } from
    "../../../../domain/session/types/device-info.type.js";

import { type DeviceRecordProps, DeviceRecord } from
    "../../../../domain/security/entities/device-record.entity.js";

import { DeviceRecordModel, DeviceRecordRecord } from "./device-record.model.js";

import { Types } from "mongoose";

type DeviceRecordDocument = {
    _id: Types.ObjectId;
} & DeviceRecordRecord;

function toDomain(document: DeviceRecordDocument): DeviceRecord {
    return DeviceRecord.create({
        ...MongooseIdMapper.toDomain(document),
    });
}

export class MongooseDeviceRecordRepository
    implements DeviceRecordRepository {

    async create(
        data: Omit<
            DeviceRecordProps,
            "id" | "createdAt" | "updatedAt"
        >
    ) {
        const document = await DeviceRecordModel.create(data);

        return toDomain(
            document.toObject()
        );
    }

    async findById(id: string) {
        const document = await DeviceRecordModel
            .findById(id)
            .lean();

        if (!document) {
            return null;
        }

        return toDomain(document);
    }

    async findByTokenHash(
        adminId: string,
        tokenHash: string
    ) {
        const document = await DeviceRecordModel
            .findOne({ adminId, tokenHash })
            .lean();

        if (!document) {
            return null;
        }

        return toDomain(document);
    }

    async updateDevice(
        id: string,
        data: {
            device: DeviceInfo;
            lastSeenAt: Date;
        }
    ): Promise<void> {
        const document = await DeviceRecordModel.findByIdAndUpdate(
            id,
            {
                $set: {
                    device: data.device,
                    lastSeenAt: data.lastSeenAt,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!document) {
            throw new Error(
                `Device record ${id} could not be found.`
            );
        }
    }
}