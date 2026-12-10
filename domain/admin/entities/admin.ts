import type { Email } from "../value-objects/email.js";

import { InvalidAdminError } from "../errors/invalid-admin.error.js";

export type AdminRole = "admin";

export interface AdminProps {
    id: string;
    name: string;
    email: Email;
    passwordHash: string;
    role: AdminRole;
    createdAt: Date;
    updatedAt: Date;
}

export class Admin {
    private constructor(
        private readonly props: AdminProps
    ) {}

    static validateName(name: string): void {

        if (!name.trim()) {
            throw new InvalidAdminError(
                "Admin name cannot be empty."
            );
        }

    }

    static create(props: AdminProps): Admin {

        Admin.validateName(props.name);

        return new Admin(props);
    }

    get id(): string {
        return this.props.id;
    }

    get name(): string {
        return this.props.name;
    }

    get passwordHash(): string {
        return this.props.passwordHash;
    }

    get email(): Email {
        return this.props.email;
    }

    get role(): AdminRole {
        return this.props.role;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}