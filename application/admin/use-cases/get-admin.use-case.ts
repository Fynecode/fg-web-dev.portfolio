import type { AdminProps } from "../../../domain/admin/entities/admin.js";
import type { AdminRepository } from "../../../domain/admin/repositories/admin.repository.js";

import { AdminNotFoundError } from "../errors/admin-not-found.error.js";

export class GetAdminUseCase {
    constructor(
        private readonly adminRepository: AdminRepository
    ) {}

    async execute(id: string): Promise<Omit<AdminProps, "passwordHash">> {
        const admin = await this.adminRepository.findById(id);

        if (!admin) {
            throw new AdminNotFoundError();
        }

        return admin;
    }
}