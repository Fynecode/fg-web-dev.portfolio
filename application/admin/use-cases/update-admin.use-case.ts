import type { AdminRepository } from "../../../domain/admin/repositories/admin.repository.js";
import type { AdminProps } from "../../../domain/admin/entities/admin.js";

import { AdminNotFoundError } from "../errors/admin-not-found.error.js";

type UpdateAdminData = Pick<AdminProps, "name">;

export class UpdateAdminUseCase {
    constructor(
        private readonly adminRepository: AdminRepository
    ) {}

    async execute(
        id: string,
        data: UpdateAdminData
    ): Promise<void> {
        const admin = await this.adminRepository.findById(id);

        if (!admin) {
            throw new AdminNotFoundError();
        }

        await this.adminRepository.update(id, data);
    }
}