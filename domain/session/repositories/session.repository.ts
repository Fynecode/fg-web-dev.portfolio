import type { Session, SessionProps } from "../entities/session.entity.js";
import type { RefreshTokenRecord } from "../types/refresh-token-record.type.js";

export type NewSessionData = Omit<
    SessionProps,
    "id" | "createdAt" | "updatedAt"
>;

export interface SessionRepository {
    create(data: NewSessionData): Promise<Session>;

    findById(id: string): Promise<Session | null>;

    findByTokenHash(hash: string): Promise<Session | null>;

    rotateRefreshToken(
        currentTokenHash: string,
        newToken: RefreshTokenRecord
    ): Promise<RefreshTokenRotationResult>;

    revoke(sessionId: string): Promise<void>;

    revokeAll(adminId: string): Promise<void>;

    deleteExpired(): Promise<void>;
}

export type RefreshTokenRotationResult =
    | { status: "rotated"; session: Session }
    | {
          status: "reuse_detected";
          sessionId: string;
          adminId: string;
          deviceRecordId: string;
      }
    | { status: "invalid" };