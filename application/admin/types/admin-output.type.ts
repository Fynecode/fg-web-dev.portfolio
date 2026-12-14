import type { AdminProps } from
    "../../../domain/admin/entities/admin.js";


export type AdminOutput = Omit<
    AdminProps,
    "passwordHash" | "email"
> & {
    email: string;
};