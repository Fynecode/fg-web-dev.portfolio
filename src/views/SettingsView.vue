<script setup lang="ts">

import { computed, ref } from "vue";

import {
    UserPen,
    Mail,
    Lock,
    ShieldCheck
} from "lucide-vue-next";


// UI components

import BaseCard from "@/components/ui/BaseCard.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import LoadingState from "@/components/ui/LoadingState.vue";


// Account components

import EditAdminProfile from
    "@/components/admin-comps/edit-admin-profile.vue";


// Store

import { useAdminStore } from
    "@/features/admin/admin.store";


// Types

import type { AdminEditTab } from
    "@/features/admin/admin.types";


const adminStore = useAdminStore();


const user = computed(() => adminStore.profile);


const modalOpen = ref(false);

const activeTab = ref<AdminEditTab>("details");


// Administrator initials

const initials = computed(() => {

    const name = user.value?.name.trim() || "Administrator";


    return name
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");

});


// Open editing modal

function openModal(tab: AdminEditTab): void {

    if (adminStore.isUpdating) return;


    activeTab.value = tab;

    modalOpen.value = true;

}

</script>


<template>

    <main class="flex min-w-0 flex-col gap-8">

        <!-- Page heading -->

        <header>

            <h1
                class="
                    font-display text-2xl font-bold
                    tracking-tight text-ink sm:text-3xl
                "
            >

                Settings

            </h1>


            <p class="mt-2 text-sm leading-6 text-muted">

                Manage your account information and security.

            </p>

        </header>


        <BaseCard v-if="!user">

            <LoadingState message="Loading profile..." />

        </BaseCard>


        <template v-else>

            <!-- Account profile -->

            <BaseCard>

                <header
                    class="
                        flex flex-wrap items-start
                        justify-between gap-4
                    "
                >

                    <div>

                        <h2 class="text-lg font-semibold text-ink">

                            Account profile

                        </h2>


                        <p class="mt-1 text-sm text-muted">

                            Your personal information
                            and administrator role.

                        </p>

                    </div>


                    <BaseButton
                        variant="soft"
                        :disabled="adminStore.isUpdating"
                        @click="openModal('details')"
                    >

                        <template #icon>

                            <UserPen :size="17" />

                        </template>

                        Edit profile

                    </BaseButton>

                </header>


                <!-- Profile identity -->

                <div class="my-6 flex items-center gap-4">

                    <div
                        class="
                            flex size-16 shrink-0 items-center
                            justify-center rounded-card
                            bg-brand-soft text-xl font-bold
                            text-brand-purple sm:size-20
                            sm:text-2xl
                        "
                        aria-hidden="true"
                    >

                        {{ initials }}

                    </div>


                    <div class="min-w-0">

                        <h3
                            class="
                                break-words text-lg
                                font-semibold text-ink
                            "
                        >

                            {{ user.name }}

                        </h3>


                        <div
                            class="
                                mt-2 inline-flex items-center
                                gap-1.5 rounded-full
                                bg-brand-soft px-3 py-1.5
                                text-xs font-medium
                                text-brand-purple
                            "
                        >

                            <ShieldCheck :size="14" />

                            Administrator

                        </div>

                    </div>

                </div>


                <!-- Profile information -->

                <dl
                    class="
                        grid grid-cols-1 gap-5
                        border-t border-line pt-6
                        sm:grid-cols-2
                    "
                >

                    <div class="min-w-0">

                        <dt class="text-xs font-medium text-muted">

                            Full name

                        </dt>


                        <dd
                            class="
                                mt-2 break-words
                                text-sm font-medium text-ink
                            "
                        >

                            {{ user.name }}

                        </dd>

                    </div>


                    <div class="min-w-0">

                        <dt class="text-xs font-medium text-muted">

                            Email address

                        </dt>


                        <dd
                            class="
                                mt-2 break-all
                                text-sm font-medium text-ink
                            "
                        >

                            {{ user.email }}

                        </dd>

                    </div>

                </dl>

            </BaseCard>


            <!-- Account security -->

            <BaseCard>

                <header>

                    <h2 class="text-lg font-semibold text-ink">

                        Account security

                    </h2>


                    <p class="mt-1 text-sm text-muted">

                        Manage your sign-in credentials.

                    </p>

                </header>


                <div class="mt-6 divide-y divide-line">

                    <!-- Email -->

                    <div
                        class="
                            flex flex-col gap-4 pb-5
                            sm:flex-row sm:items-center
                            sm:justify-between
                        "
                    >

                        <div class="flex items-start gap-4">

                            <div
                                class="
                                    flex size-11 shrink-0
                                    items-center justify-center
                                    rounded-control bg-brand-soft
                                    text-brand-purple
                                "
                            >

                                <Mail :size="20" />

                            </div>


                            <div>

                                <h3 class="font-semibold text-ink">

                                    Email address

                                </h3>


                                <p class="mt-1 text-sm text-muted">

                                    Update the email used to sign in.

                                </p>

                            </div>

                        </div>


                        <BaseButton
                            variant="secondary"
                            :disabled="adminStore.isUpdating"
                            @click="openModal('email')"
                        >

                            Change email

                        </BaseButton>

                    </div>


                    <!-- Password -->

                    <div
                        class="
                            flex flex-col gap-4 pt-5
                            sm:flex-row sm:items-center
                            sm:justify-between
                        "
                    >

                        <div class="flex items-start gap-4">

                            <div
                                class="
                                    flex size-11 shrink-0
                                    items-center justify-center
                                    rounded-control bg-brand-soft
                                    text-brand-purple
                                "
                            >

                                <Lock :size="20" />

                            </div>


                            <div>

                                <h3 class="font-semibold text-ink">

                                    Password

                                </h3>


                                <p class="mt-1 text-sm text-muted">

                                    Keep your administrator
                                    account secure.

                                </p>

                            </div>

                        </div>


                        <BaseButton
                            variant="secondary"
                            :disabled="adminStore.isUpdating"
                            @click="openModal('password')"
                        >

                            Change password

                        </BaseButton>

                    </div>

                </div>

            </BaseCard>

        </template>


        <!-- Account editing modal -->

        <EditAdminProfile
            v-if="modalOpen"
            :initial-tab="activeTab"
            @close="modalOpen = false"
        />

    </main>

</template>