import { describe, it, expect } from "vitest";

import {
    SecurityEvent,
    type SecurityEventProps
} from "../../../../domain/security/entities/security-event.entity.js";


describe("SecurityEvent", () => {

    it("should represent a refresh token reuse event", () => {

        const props: SecurityEventProps = {

            id: "event-001",

            adminId: "admin-001",

            sessionId: "session-001",

            deviceRecordId: "device-001",

            type: "refresh_token_reuse",

            occurredAt: new Date("2026-01-01T12:00:00Z")

        };

        const event = new SecurityEvent(props);

        expect(event.id).toBe(props.id);

        expect(event.adminId).toBe(props.adminId);

        expect(event.sessionId).toBe(props.sessionId);

        expect(event.deviceRecordId).toBe(
            props.deviceRecordId
        );

        expect(event.type).toBe("refresh_token_reuse");

        expect(event.occurredAt).toEqual(props.occurredAt);

    });

});