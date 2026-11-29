export interface SessionRepository {
    create(): Promise<void>;
}