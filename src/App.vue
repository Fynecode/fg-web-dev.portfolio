
<script setup lang="ts">

import { ref, watch } from "vue";

import {
    RouterView,
    useRouter,
    useRoute
} from "vue-router";

import { Loader2 } from "lucide-vue-next";

import { useAuthStore } from
    "@/features/auth/auth.store";


import BaseButton from "@/components/ui/BaseButton.vue";

import LoadingState from "@/components/ui/LoadingState.vue";

const authStore = useAuthStore();

const router = useRouter();

const route = useRoute();

const retrying = ref(false);


async function synchronizeRoute(): Promise<void> {

    if (authStore.status === "unauthenticated") {

        if (route.meta.requiresAuth) {

            await router.replace({
                name: "login"
            });

        }

    } else if (authStore.status === "authenticated") {

        if (route.meta.guestOnly) {

            await router.replace({
                name: "dashboard"
            });

        }

    }

}


watch(
    [
        () => authStore.status,
        () => route.fullPath
    ],
    () => {

        void synchronizeRoute();

    }
);


async function retryInitialization(): Promise<void> {

    retrying.value = true;

    try {

        await authStore.initialize();

        await synchronizeRoute();

    } catch {

        // The unavailable state remains active.

    } finally {

        retrying.value = false;

    }

}

</script>


<template>

    <!-- Session initialization -->

    <main
        v-if="
            authStore.status === 'uninitialized' ||
            authStore.status === 'initializing'
        "
        class="
            admin-shell flex min-h-dvh
            items-center justify-center
        "
    >

        <LoadingState
            message="Initializing your workspace..."
        />

    </main>

    <!-- Backend unavailable -->

    <main
        v-else-if="authStore.status === 'unavailable'"
        class="
            admin-shell flex min-h-dvh
            items-center justify-center px-6
        "
    >

        <section
            class="
                w-full max-w-md rounded-card
                border border-line bg-surface
                p-8 text-center shadow-card
            "
        >

            <h1 class="text-2xl font-bold text-ink">
                Unable to connect
            </h1>

            <p class="mt-3 text-sm leading-6 text-muted">
                We couldn't verify your session.
                Please check your connection and try again.
            </p>

            <BaseButton
                class="mt-6"
                :loading="retrying"
                loading-text="Connecting..."
                @click="retryInitialization"
            >
                Try again
            </BaseButton>

        </section>

    </main>

    <!-- Application content -->

    <RouterView
        v-else-if="
            !route.meta.requiresAuth ||
            authStore.isAuthenticated
        "
    />

</template>