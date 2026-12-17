<script setup lang="ts">
import { computed } from "vue";
import { RouterLink, useRoute } from "vue-router";

import {
    LayoutDashboard,
    Settings,
    LogOut,
    X
} from "lucide-vue-next";

import BaseButton from "@/components/ui/BaseButton.vue";

import { useAdminStore } from "@/features/admin/admin.store";
import { useLogout } from "@/composables/use-logout";

withDefaults(defineProps<{
    mobile?: boolean;
}>(), {
    mobile: false
});

const emit = defineEmits<{
    close: [];
    navigate: [];
}>();

const route = useRoute();

const adminStore = useAdminStore();

const { logout, authStore } = useLogout();

const menuItems = [
    {
        label: "Dashboard",
        name: "dashboard",
        icon: LayoutDashboard
    },
    {
        label: "Settings",
        name: "settings",
        icon: Settings
    }
] as const;

const adminName = computed(() =>
    adminStore.profile?.name || "Administrator"
);

const initials = computed(() =>
    adminName.value
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0))
        .join("")
        .toUpperCase()
);

function isActive(name: string): boolean {

    if (name === "dashboard") {

        return (
            route.name === "dashboard" ||
            route.name === "projects/featured/:id"
        );

    }

    return route.name === name;

}
</script>

<template>

    <aside
        class="
            flex h-full min-h-0 w-full flex-col
            bg-surface text-ink
        "
    >

        <!-- Branding -->

        <div
            class="
                flex items-start justify-between
                gap-3 border-b border-line px-6 py-6
            "
        >

            <RouterLink
                :to="{ name: 'dashboard' }"
                class="min-w-0"
                @click="emit('navigate')"
            >

                <span
                    class="
                        block font-display text-2xl
                        font-bold tracking-tight
                    "
                >
                    Fyne<span class="text-brand-gradient">code.</span>
                </span>

                <span
                    class="
                        mt-1 block text-[10px] font-semibold
                        uppercase tracking-[0.18em] text-muted
                    "
                >
                    Admin workspace
                </span>

            </RouterLink>

            <button
                v-if="mobile"
                type="button"
                aria-label="Close navigation"
                class="
                    rounded-control p-2 text-muted
                    hover:bg-panel
                "
                @click="emit('close')"
            >
                <X :size="20" />
            </button>

        </div>

        <!-- Navigation -->

        <nav
            aria-label="Admin navigation"
            class="flex-1 overflow-y-auto px-4 py-7"
        >

            <p
                class="
                    mb-3 px-3 text-[11px] font-semibold
                    uppercase tracking-wider text-muted
                "
            >
                Workspace
            </p>

            <ul class="space-y-1.5">

                <li
                    v-for="item in menuItems"
                    :key="item.name"
                >

                    <RouterLink
                        :to="{ name: item.name }"
                        :class="
                            isActive(item.name)
                                ? 'bg-brand-soft text-brand-purple'
                                : 'text-muted hover:bg-panel hover:text-ink'
                        "
                        class="
                            flex min-h-11 items-center gap-3
                            rounded-control px-3 py-2.5
                            text-sm font-semibold
                            transition-colors
                        "
                        @click="emit('navigate')"
                    >

                        <component
                            :is="item.icon"
                            :size="19"
                            aria-hidden="true"
                        />

                        {{ item.label }}

                    </RouterLink>

                </li>

            </ul>

        </nav>

        <!-- Administrator -->

        <div class="border-t border-line p-4">

            <div class="mb-4 flex items-center gap-3 px-2">

                <div
                    class="
                        flex size-10 shrink-0 items-center
                        justify-center rounded-full
                        bg-brand-soft font-semibold
                        text-brand-purple
                    "
                    aria-hidden="true"
                >
                    {{ initials }}
                </div>

                <div class="min-w-0">

                    <p class="truncate text-sm font-semibold">
                        {{ adminName }}
                    </p>

                    <p class="text-xs text-muted">
                        Administrator
                    </p>

                </div>

            </div>

            <BaseButton
                variant="ghost"
                block
                :loading="authStore.isLoggingOut"
                loading-text="Signing out..."
                @click="logout"
            >

                <template #icon>
                    <LogOut :size="17" />
                </template>

                Sign out

            </BaseButton>

        </div>

    </aside>

</template>