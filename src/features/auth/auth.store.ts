
import { defineStore } from "pinia";

import { ref, computed } from "vue";

import { ApiError } from "@/api/api-error";

import { authService } from "./auth.service";

import { useAdminStore } from
    "../admin/admin.store";

import type {
    LoginInput,
    AuthStatus
} from "./auth.types";

import type { Admin } from
    "../admin/admin.types";


export const useAuthStore = defineStore("auth", () => {

    const adminStore = useAdminStore();


    // State

    const initialized = ref(false);

    const isInitializing = ref(false);

    const isLoggingIn = ref(false);

    const isLoggingOut = ref(false);

    const sessionUnavailable = ref(false);


    let initializationPromise: Promise<void> | null = null;


    // Getters

    const isAuthenticated = computed(
        () => adminStore.admin !== null
    );


    const status = computed<AuthStatus>(() => {

        if (isInitializing.value) {
            return "initializing";
        }

        if (sessionUnavailable.value) {
            return "unavailable";
        }

        if (!initialized.value) {
            return "uninitialized";
        }

        return isAuthenticated.value
            ? "authenticated"
            : "unauthenticated";

    });


    // Clear authenticated state

    function clearSession(): void {

        adminStore.clearAdmin();

        initialized.value = true;

        sessionUnavailable.value = false;

    }


    // Initialize session

    async function initializeSession(): Promise<void> {

        isInitializing.value = true;

        sessionUnavailable.value = false;

        try {

            await adminStore.fetchAdmin();

            initialized.value = true;

        } catch (error: unknown) {

            if (
                error instanceof ApiError &&
                error.status === 401 &&
                error.code === "UNAUTHENTICATED"
            ) {

                clearSession();

                return;

            }


            sessionUnavailable.value = true;

            throw error;

        } finally {

            isInitializing.value = false;

        }

    }


    function initialize(): Promise<void> {

        if (initializationPromise) {
            return initializationPromise;
        }

        if (initialized.value && !sessionUnavailable.value) {
            return Promise.resolve();
        }


        initializationPromise =
            initializeSession().finally(() => {
                initializationPromise = null;
            });


        return initializationPromise;

    }


    // Login

    async function login(
        input: LoginInput
    ): Promise<Admin> {

        isLoggingIn.value = true;

        try {

            const admin =
                await authService.login(input);

            adminStore.setAdmin(admin);

            initialized.value = true;

            sessionUnavailable.value = false;

            return admin;

        } finally {

            isLoggingIn.value = false;

        }

    }


    // Logout

    async function logout(): Promise<void> {

        isLoggingOut.value = true;

        try {

            await authService.logout();

            clearSession();

        } finally {

            isLoggingOut.value = false;

        }

    }


    return {

        initialized,
        isInitializing,
        isLoggingIn,
        isLoggingOut,
        sessionUnavailable,

        isAuthenticated,
        status,

        initialize,
        login,
        logout,
        clearSession

    };

});
