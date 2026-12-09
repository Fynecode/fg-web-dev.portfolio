export interface RefreshTokenRecord {
    hash: string;
    createdAt: Date;
    rotateAt: Date;
    expiresAt: Date;
    usedAt: Date | null;
}