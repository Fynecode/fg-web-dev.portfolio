
import { useToast } from "vue-toastification";

import { useAuthStore } from "@/features/auth/auth.store";

export function useLogout() {

    const authStore = useAuthStore();

    const toast = useToast();

    async function logout(): Promise<void> {

        if (authStore.isLoggingOut) {
            return;
        }


        try {

            await authStore.logout();

            toast.success("Logged out successfully.");

        } catch (error: unknown) {

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to log out."
            );

        }

    }


    return {

        logout,

        authStore

    };

}