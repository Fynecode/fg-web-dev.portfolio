import type {
    SecurityEvent,
    SecurityEventProps
} from "../entities/security-event.entity.js";

export interface SecurityEventRepository {
    create(
        event: Omit<SecurityEventProps, "id">
    ): Promise<SecurityEvent>;

    findByAdminId(adminId: string): Promise<SecurityEvent[]>;
}