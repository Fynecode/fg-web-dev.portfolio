import type { AdminRepository } from
    "../../../domain/admin/repositories/admin.repository.js";

import type { AdminOutput } from
    "../types/admin-output.type.js";

import { toAdminOutput } from
    "../mappers/admin-output.mapper.js";

import { AdminNotFoundError } from
    "../errors/admin-not-found.error.js";


export class GetAdminUseCase {

    constructor(
        private readonly adminRepository: AdminRepository
    ) {}


    async execute(id: string): Promise<AdminOutput> {

        const admin =
            await this.adminRepository.findById(id);

        if (!admin) {
            throw new AdminNotFoundError();
        }

        return toAdminOutput(admin);

    }

}