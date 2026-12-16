
import { defineStore } from "pinia";

import { adminProfileCache } from "./admin-profile.cache";

import type { AdminProfile } from "./admin.types";

import { ref, computed } from "vue";

import { adminService } from "./admin.service";

import type {
    Admin,
    UpdateAdminInput,
    ChangeEmailInput,
    ChangePasswordInput,
    CredentialChangeResponse
} from "./admin.types";


export const useAdminStore = defineStore("admin", () => {

    // State

    const admin = ref<Admin | null>(null);

    const cachedProfile = ref<AdminProfile | null>(
        adminProfileCache.get()
    );

    const isUpdating = ref(false);

    // Getters

    const isAdmin = computed(
        () => admin.value?.role === "admin"
    );


    // State management

    function setAdmin(value: Admin): void {

        admin.value = value;

        cachedProfile.value = {
            name: value.name,
            email: value.email
        };

        adminProfileCache.set(cachedProfile.value);

    }


    function clearAdmin(): void {

        admin.value = null;

        cachedProfile.value = null;

        adminProfileCache.clear();

    }


    // Retrieve administrator

    async function fetchAdmin(): Promise<Admin> {

        const result = await adminService.getMe();

        setAdmin(result);

        return result;

    }


    // Update administrator details

    async function updateAdmin(
        input: UpdateAdminInput
    ): Promise<Admin> {

        isUpdating.value = true;

        try {

            const result =
                await adminService.updateMe(input);

            setAdmin(result);

            return result;

        } finally {

            isUpdating.value = false;

        }

    }


    // Change email

    async function changeEmail(
        input: ChangeEmailInput
    ): Promise<CredentialChangeResponse> {

        isUpdating.value = true;

        try {

            const result =
                await adminService.changeEmail(input);

            if (result.requiresLogin) {
                clearAdmin();
            }

            return result;

        } finally {

            isUpdating.value = false;

        }

    }

    const profile = computed<AdminProfile | null>(() => {

        if (admin.value) {

            return {
                name: admin.value.name,
                email: admin.value.email
            };

        }

        return cachedProfile.value;

    });


    // Change password

    async function changePassword(
        input: ChangePasswordInput
    ): Promise<CredentialChangeResponse> {

        isUpdating.value = true;

        try {

            const result =
                await adminService.changePassword(input);

            if (result.requiresLogin) {
                clearAdmin();
            }

            return result;

        } finally {

            isUpdating.value = false;

        }

    }


    return {

        admin,
        isUpdating,
        profile,

        isAdmin,

        setAdmin,
        clearAdmin,

        fetchAdmin,
        updateAdmin,
        changeEmail,
        changePassword

    };

});
