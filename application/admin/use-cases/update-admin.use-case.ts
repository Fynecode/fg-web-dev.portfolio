import type { AdminRepository } from
    "../../../domain/admin/repositories/admin.repository.js";

import { Admin, type AdminProps } from
    "../../../domain/admin/entities/admin.js";

import type { AdminOutput } from
    "../types/admin-output.type.js";

import { toAdminOutput } from
    "../mappers/admin-output.mapper.js";

import { AdminNotFoundError } from
    "../errors/admin-not-found.error.js";


type UpdateAdminData = Pick<AdminProps, "name">;


export class UpdateAdminUseCase {

    constructor(
        private readonly adminRepository: AdminRepository
    ) {}


    async execute(
        id: string,
        data: UpdateAdminData
    ): Promise<AdminOutput> {

        const name = data.name.trim();

        Admin.validateName(name);


        const admin =
            await this.adminRepository.update(id, {
                name
            });

        if (!admin) {
            throw new AdminNotFoundError();
        }


        return toAdminOutput(admin);

    }

}