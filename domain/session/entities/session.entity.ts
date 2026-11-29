import type { DeviceInfo } from "../types/device-info.type.js";
import type { RefreshTokenRecord } from "../types/refresh-token-record.type.js";

export interface SessionProps {
    id: string;
    adminId: string;
    deviceRecordId: string;
    tokens: RefreshTokenRecord[];
    refreshCount: number;
    createdAt: Date;
    updatedAt: Date;
    expiresAt: Date;
    revokedAt: Date | null;
}

export class Session {
    constructor(private readonly props: SessionProps) {}

    get id(): string {
        return this.props.id;
    }

    get adminId(): string {
        return this.props.adminId;
    }

    get deviceRecordId(): string {
        return this.props.deviceRecordId;
    }

    get tokens(): RefreshTokenRecord[] {
        return this.props.tokens;
    }

    get refreshCount(): number {
        return this.props.refreshCount;
    }

    get expiresAt(): Date {
        return this.props.expiresAt;
    }

    get revokedAt(): Date | null {
        return this.props.revokedAt;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}