export type SecurityEventType =
    | "refresh_token_reuse";

export interface SecurityEventProps {
    id: string;
    adminId: string;
    sessionId: string;
    deviceRecordId: string;
    type: SecurityEventType;
    occurredAt: Date;
}

export class SecurityEvent {
    constructor(private readonly props: SecurityEventProps) {}

    get id(): string {
        return this.props.id;
    }

    get adminId(): string {
        return this.props.adminId;
    }

    get sessionId(): string {
        return this.props.sessionId;
    }

    get deviceRecordId(): string {
        return this.props.deviceRecordId;
    }

    get type(): SecurityEventType {
        return this.props.type;
    }

    get occurredAt(): Date {
        return this.props.occurredAt;
    }
}