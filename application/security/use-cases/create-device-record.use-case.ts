import type { DeviceRecord } from
    "../../../domain/security/entities/device-record.entity.js";
import type { DeviceRecordRepository } from
    "../../../domain/security/repositories/device-record.repository.js";
import type { DeviceInfo } from
    "../../../domain/session/types/device-info.type.js";
import type { DeviceTokenService } from
    "../ports/device-token-service.js";

export interface CreateDeviceRecordInput {
    adminId: string;
    recognitionToken: string | null;
    device: DeviceInfo;
}

export interface CreateDeviceRecordOutput {
    deviceRecord: DeviceRecord;
    recognitionToken: string | null;
}

export class CreateDeviceRecordUseCase {
    constructor(
        private readonly deviceRecordRepository: DeviceRecordRepository,
        private readonly deviceTokenService: DeviceTokenService,
    ) {}

    async execute(
        input: CreateDeviceRecordInput
    ): Promise<CreateDeviceRecordOutput> {
        const now = new Date();

        if (input.recognitionToken) {
            const tokenHash = this.deviceTokenService.hash(
                input.recognitionToken
            );

            const existingDevice =
                await this.deviceRecordRepository.findByTokenHash(
                    input.adminId,
                    tokenHash
                );

            if (existingDevice) {
                await this.deviceRecordRepository.updateDevice(
                    existingDevice.id,
                    {
                        device: input.device,
                        lastSeenAt: now,
                    }
                );

                return {
                    deviceRecord: existingDevice,
                    recognitionToken: null,
                };
            }
        }

        const recognitionToken = this.deviceTokenService.generate();
        const tokenHash = this.deviceTokenService.hash(recognitionToken);

        const deviceRecord = await this.deviceRecordRepository.create({
            adminId: input.adminId,
            tokenHash,
            device: input.device,
            firstSeenAt: now,
            lastSeenAt: now,
        });

        return {
            deviceRecord,
            recognitionToken,
        };
    }
}