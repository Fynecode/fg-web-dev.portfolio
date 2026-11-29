export interface RefreshTokenRecord {
    hash: string;
    createdAt: Date;
    expiresAt: Date;
    usedAt: Date | null;
}