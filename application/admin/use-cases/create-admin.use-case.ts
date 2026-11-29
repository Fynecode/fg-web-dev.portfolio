import type { Admin } from "../../../domain/admin/entities/admin.js";
import type { AdminProps } from "../../../domain/admin/entities/admin.js";
import type { AdminRepository } from "../../../domain/admin/repositories/admin.repository.js";

type CreateAdminData = Omit<
    AdminProps,
    "id" | "createdAt" | "updatedAt"
>;

export class CreateAdminUseCase {
    constructor(
        private readonly adminRepository: AdminRepository
    ) {}

    async execute(data: CreateAdminData): Promise<Admin> {
        return this.adminRepository.create(data);
    }
}