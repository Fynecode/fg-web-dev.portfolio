export interface DeviceTokenService {
    generate(): string;
    hash(token: string): string;
}