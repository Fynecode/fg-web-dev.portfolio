<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import {
    Menu,
    ChevronRight
} from "lucide-vue-next";

import { useAdminStore } from "@/features/admin/admin.store";

defineProps<{
    menuOpen: boolean;
}>();

const emit = defineEmits<{
    "toggle-menu": [];
}>();

const route = useRoute();

const adminStore = useAdminStore();

const pageTitle = computed(() =>
    route.meta.title ?? "Workspace"
);

const initials = computed(() => {

    const name =
        adminStore.profile?.name || "Administrator";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase();

});
</script>

<template>

    <header
        class="
            sticky top-0 z-30 flex shrink-0
            items-center justify-between gap-4
            border-b border-line bg-surface
            px-4 sm:px-6 lg:px-8
        "
        :style="{ height: 'var(--header-height)' }"
    >

        <div class="flex min-w-0 items-center gap-3">

            <button
                type="button"
                aria-label="Toggle navigation"
                :aria-expanded="menuOpen"
                aria-controls="mobile-admin-navigation"
                class="
                    rounded-control p-2 text-muted
                    hover:bg-panel lg:hidden
                "
                @click="emit('toggle-menu')"
            >
                <Menu :size="23" />
            </button>

            <nav
                aria-label="Breadcrumb"
                class="flex min-w-0 items-center gap-2"
            >

                <span class="hidden text-sm text-muted sm:block">
                    Workspace
                </span>

                <ChevronRight
                    :size="15"
                    class="hidden shrink-0 text-muted sm:block"
                    aria-hidden="true"
                />

                <template
                    v-if="route.name === 'projects/featured/:id'"
                >

                    <RouterLink
                        :to="{ name: 'dashboard' }"
                        class="
                            hidden text-sm text-muted
                            hover:text-brand-purple md:block
                        "
                    >
                        Dashboard
                    </RouterLink>

                    <ChevronRight
                        :size="15"
                        class="hidden shrink-0 text-muted md:block"
                        aria-hidden="true"
                    />

                </template>

                <span
                    aria-current="page"
                    class="truncate text-sm font-semibold text-ink"
                >
                    {{ pageTitle }}
                </span>

            </nav>

        </div>

        <RouterLink
            :to="{ name: 'settings' }"
            aria-label="Account settings"
            title="Account settings"
            class="
                flex shrink-0 items-center gap-3
                rounded-control p-1
                transition-colors hover:bg-panel
            "
        >

            <div
                class="
                    flex size-9 items-center justify-center
                    rounded-full bg-brand-soft
                    text-sm font-semibold text-brand-purple
                "
                aria-hidden="true"
            >
                {{ initials }}
            </div>

            <div class="hidden pr-2 text-left sm:block">

                <p class="text-xs font-semibold text-ink">
                    {{ adminStore.profile?.name || "Administrator" }}
                </p>

                <p class="text-[11px] text-muted">
                    Administrator
                </p>

            </div>

        </RouterLink>

    </header>

</template>