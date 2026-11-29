import type { DeviceInfo } from "../../session/types/device-info.type.js";

export interface DeviceRecordProps {
    id: string;
    adminId: string;
    device: DeviceInfo;
    firstSeenAt: Date;
    lastSeenAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

export class DeviceRecord {
    constructor(private readonly props: DeviceRecordProps) {}

    get id(): string {
        return this.props.id;
    }

    get adminId(): string {
        return this.props.adminId;
    }

    get device(): DeviceInfo {
        return this.props.device;
    }

    get firstSeenAt(): Date {
        return this.props.firstSeenAt;
    }

    get lastSeenAt(): Date {
        return this.props.lastSeenAt;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}