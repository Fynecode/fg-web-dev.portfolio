import {
    describe, it, expect,
    beforeEach, afterEach, vi
} from "vitest";

import { CreateDeviceRecordUseCase } from
    "../../../../application/security/use-cases/create-device-record.use-case.js";

import {
    createDeviceInfo,
    createDeviceRecord
} from "../../../fixtures/device-record.fixture.js";

import { createDeviceRecordRepositoryMock } from
    "../../../helpers/device-record-repository.mock.js";

import { createDeviceTokenServiceMock } from
    "../../../helpers/device-token-service.mock.js";


describe("CreateDeviceRecordUseCase", () => {

    let repository: ReturnType<
        typeof createDeviceRecordRepositoryMock
    >;

    let tokenService: ReturnType<
        typeof createDeviceTokenServiceMock
    >;

    let useCase: CreateDeviceRecordUseCase;

    const now = new Date("2026-01-01T11:00:00Z");

    const input = {

        adminId: "admin-001",

        recognitionToken: null,

        device: createDeviceInfo()

    };


    beforeEach(() => {

        vi.useFakeTimers();

        vi.setSystemTime(now);

        repository = createDeviceRecordRepositoryMock();

        tokenService = createDeviceTokenServiceMock();

        useCase = new CreateDeviceRecordUseCase(
            repository,
            tokenService
        );

        tokenService.generate.mockReturnValue(
            "raw-device-token"
        );

        tokenService.hash.mockReturnValue(
            "device-token-hash"
        );

        repository.create.mockResolvedValue(
            createDeviceRecord()
        );

    });


    afterEach(() => {

        vi.useRealTimers();

    });


    describe("New devices", () => {

        it("should register a device without a recognition token", async () => {

            await useCase.execute(input);

            expect(repository.create).toHaveBeenCalledWith({

                adminId: input.adminId,

                tokenHash: "device-token-hash",

                device: input.device,

                firstSeenAt: now,

                lastSeenAt: now

            });

            expect(repository.findByTokenHash)
                .not.toHaveBeenCalled();

        });


        it("should generate and hash a recognition token", async () => {

            await useCase.execute(input);

            expect(tokenService.generate)
                .toHaveBeenCalledOnce();

            expect(tokenService.hash)
                .toHaveBeenCalledWith("raw-device-token");

            const [data] = repository.create.mock.calls[0]!;

            expect(data.tokenHash)
                .not.toBe("raw-device-token");

        });


        it("should return the persisted record and raw token", async () => {

            const deviceRecord = createDeviceRecord();

            repository.create.mockResolvedValue(deviceRecord);

            expect(await useCase.execute(input)).toEqual({

                deviceRecord,

                recognitionToken: "raw-device-token"

            });

        });


        it("should register a new device when the supplied token is unknown", async () => {

            repository.findByTokenHash.mockResolvedValue(null);

            tokenService.hash
                .mockReturnValueOnce("unknown-token-hash")
                .mockReturnValueOnce("device-token-hash");

            const result = await useCase.execute({

                ...input,

                recognitionToken: "unknown-token"

            });

            expect(repository.findByTokenHash)
                .toHaveBeenCalledWith(
                    input.adminId,
                    "unknown-token-hash"
                );

            expect(repository.create)
                .toHaveBeenCalledOnce();

            expect(result.recognitionToken)
                .toBe("raw-device-token");

        });

    });


    describe("Recognized devices", () => {

        it("should find an existing device using its hashed token", async () => {

            const deviceRecord = createDeviceRecord();

            repository.findByTokenHash.mockResolvedValue(
                deviceRecord
            );

            await useCase.execute({

                ...input,

                recognitionToken: "existing-token"

            });

            expect(tokenService.hash)
                .toHaveBeenCalledWith("existing-token");

            expect(repository.findByTokenHash)
                .toHaveBeenCalledWith(
                    input.adminId,
                    "device-token-hash"
                );

        });


        it("should update device details and last seen time", async () => {

            const deviceRecord = createDeviceRecord();

            const device = createDeviceInfo({
                browser: "Firefox"
            });

            repository.findByTokenHash.mockResolvedValue(
                deviceRecord
            );

            await useCase.execute({

                ...input,

                recognitionToken: "existing-token",

                device

            });

            expect(repository.updateDevice)
                .toHaveBeenCalledWith(deviceRecord.id, {

                    device,

                    lastSeenAt: now

                });

        });


        it("should not create duplicate device records", async () => {

            repository.findByTokenHash.mockResolvedValue(
                createDeviceRecord()
            );

            await useCase.execute({

                ...input,

                recognitionToken: "existing-token"

            });

            expect(repository.create)
                .not.toHaveBeenCalled();

            expect(tokenService.generate)
                .not.toHaveBeenCalled();

        });


        it("should return the existing record without issuing another token", async () => {

            const deviceRecord = createDeviceRecord();

            repository.findByTokenHash.mockResolvedValue(
                deviceRecord
            );

            const result = await useCase.execute({

                ...input,

                recognitionToken: "existing-token"

            });

            expect(result).toEqual({

                deviceRecord,

                recognitionToken: null

            });

        });

    });


    describe("Dependency failures", () => {

        it("should propagate device lookup failures", async () => {

            const error = new Error("Database unavailable");

            repository.findByTokenHash.mockRejectedValue(error);

            await expect(

                useCase.execute({
                    ...input,
                    recognitionToken: "existing-token"
                })

            ).rejects.toBe(error);

            expect(repository.create)
                .not.toHaveBeenCalled();

        });


        it("should propagate device creation failures", async () => {

            const error = new Error("Device creation failed");

            repository.create.mockRejectedValue(error);

            await expect(
                useCase.execute(input)
            ).rejects.toBe(error);

        });


        it("should propagate device update failures", async () => {

            const error = new Error("Device update failed");

            repository.findByTokenHash.mockResolvedValue(
                createDeviceRecord()
            );

            repository.updateDevice.mockRejectedValue(error);

            await expect(

                useCase.execute({
                    ...input,
                    recognitionToken: "existing-token"
                })

            ).rejects.toBe(error);

            expect(repository.create)
                .not.toHaveBeenCalled();

        });


        it("should not persist a device when token hashing fails", async () => {

            const error = new Error("Hashing failed");

            tokenService.hash.mockImplementation(() => {

                throw error;

            });

            await expect(
                useCase.execute(input)
            ).rejects.toBe(error);

            expect(repository.create)
                .not.toHaveBeenCalled();

        });

    });

});