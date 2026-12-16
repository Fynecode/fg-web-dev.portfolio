
import type { AdminProfile } from "./admin.types";


const STORAGE_KEY = "fynecode:admin-profile";


export const adminProfileCache = {

    get(): AdminProfile | null {

        try {

            const stored =
                localStorage.getItem(STORAGE_KEY);

            if (!stored) {
                return null;
            }

            const profile = JSON.parse(stored);

            if (
                typeof profile?.name !== "string" ||
                typeof profile?.email !== "string"
            ) {
                return null;
            }

            return {
                name: profile.name,
                email: profile.email
            };

        } catch {

            return null;

        }

    },


    set(profile: AdminProfile): void {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    name: profile.name,
                    email: profile.email
                })
            );

        } catch {

            // Caching is optional.

        }

    },


    clear(): void {

        try {

            localStorage.removeItem(STORAGE_KEY);

        } catch {

            // Storage may be unavailable.

        }

    }

};
