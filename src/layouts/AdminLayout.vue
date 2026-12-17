<script setup lang="ts">
import {
    ref,
    watch,
    onMounted,
    onBeforeUnmount
} from "vue";

import { RouterView, useRoute } from "vue-router";

import AdminSidebar from
    "@/components/navigation/AdminSidebar.vue";

import AdminHeader from
    "@/components/navigation/AdminHeader.vue";

const route = useRoute();

const menuOpen = ref(false);

const mobileDialog = ref<HTMLDialogElement | null>(null);

let desktopMedia: MediaQueryList | null = null;

function openMenu(): void {

    const dialog = mobileDialog.value;

    if (!dialog || dialog.open || desktopMedia?.matches) {
        return;
    }

    dialog.showModal();

    menuOpen.value = true;

}

function closeMenu(): void {

    if (mobileDialog.value?.open) {
        mobileDialog.value.close();
    }

    menuOpen.value = false;

}

function toggleMenu(): void {

    if (menuOpen.value) {
        closeMenu();
    } else {
        openMenu();
    }

}

function handleNativeClose(): void {

    menuOpen.value = false;

}

function handleBreakpointChange(event: MediaQueryListEvent): void {

    if (event.matches) {
        closeMenu();
    }

}

watch(
    () => route.fullPath,
    closeMenu
);

onMounted(() => {

    desktopMedia = window.matchMedia("(min-width: 1024px)");

    desktopMedia.addEventListener(
        "change",
        handleBreakpointChange
    );

});

onBeforeUnmount(() => {

    desktopMedia?.removeEventListener(
        "change",
        handleBreakpointChange
    );

    closeMenu();

});
</script>

<template>

    <div class="admin-shell">

        <!-- Desktop sidebar -->

        <div
            class="
                fixed inset-y-0 left-0 z-40 hidden
                border-r border-line lg:block
            "
            :style="{ width: 'var(--sidebar-width)' }"
        >

            <AdminSidebar />

        </div>

        <!-- Mobile navigation -->

        <dialog
            id="mobile-admin-navigation"
            ref="mobileDialog"
            aria-label="Admin navigation"
            class="
                fixed inset-y-0 left-0 right-auto
                m-0 h-dvh max-h-dvh
                w-[min(85vw,320px)] max-w-none
                overflow-hidden border-0
                bg-surface text-ink shadow-elevated
                backdrop:bg-ink/40
            "
            @close="handleNativeClose"
        >

            <AdminSidebar
                mobile
                @close="closeMenu"
                @navigate="closeMenu"
            />

        </dialog>

        <!-- Workspace -->

        <div
            class="
                flex min-h-dvh min-w-0 flex-col
                lg:ml-(--sidebar-width)
            "
        >

            <AdminHeader
                :menu-open="menuOpen"
                @toggle-menu="toggleMenu"
            />

            <div
                class="
                    mx-auto w-full min-w-0 flex-1
                    px-4 py-6 sm:px-6
                    lg:px-8 lg:py-8
                "
                :style="{
                    maxWidth: 'var(--content-max-width)'
                }"
            >

                <RouterView />

            </div>

        </div>

    </div>

</template>