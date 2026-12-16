import type { RefreshTokenRecord } from "../types/refresh-token-record.type.js";
import { SESSION_POLICY } from "../policies/session.policy.js";

export interface SessionProps {
    id: string;
    adminId: string;
    deviceRecordId: string;
    tokens: RefreshTokenRecord[];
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

    get expiresAt(): Date {
        return this.props.expiresAt;
    }

    get revokedAt(): Date | null {
        return this.props.revokedAt;
    }

    isExpired(now: Date): boolean {
        return this.props.expiresAt.getTime() <= now.getTime();
    }

    isRevoked(): boolean {
        return this.props.revokedAt !== null;
    }

    isActive(now: Date): boolean {
        return !this.isExpired(now) && !this.isRevoked();
    }

    findRefreshToken(
        hash: string
    ): RefreshTokenRecord | null {

        return this.props.tokens.find(
            token => token.hash === hash
        ) ?? null;

    }

    canRotateRefreshToken(now: Date): boolean {
        return (
            this.isActive(now) &&
            this.props.tokens.length <
                SESSION_POLICY.MAX_REFRESH_TOKENS
        );
    }

    shouldRotateRefreshToken(
        token: RefreshTokenRecord,
        now: Date
    ): boolean {

        return (
            this.canRotateRefreshToken(now) &&
            token.usedAt === null &&
            token.rotateAt.getTime() <= now.getTime() &&
            token.expiresAt.getTime() > now.getTime()
        );

    }
    
    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}