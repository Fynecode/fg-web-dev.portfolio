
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
        class="min-h-screen flex flex-col items-center justify-center gap-4 text-white"
    >

        <Loader2 class="w-8 h-8 animate-spin" />

        <p>Initializing application...</p>

    </main>


    <!-- Backend unavailable -->

    <main
        v-else-if="authStore.status === 'unavailable'"
        class="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-white"
    >

        <h1 class="text-2xl font-semibold">

            Unable to connect

        </h1>

        <p class="text-white/60 text-center">

            We couldn't verify your session.
            Please check your connection and try again.

        </p>

        <button
            type="button"
            :disabled="retrying"
            class="bg-white text-black rounded px-6 py-2 cursor-pointer disabled:opacity-50"
            @click="retryInitialization"
        >

            Try again

        </button>

    </main>


    <!-- Application content -->

    <RouterView
        v-else-if="
            !route.meta.requiresAuth ||
            authStore.isAuthenticated
        "
    />

</template>