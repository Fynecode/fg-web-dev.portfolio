<script setup lang="ts">

import { ref, watch, computed } from "vue";

import { useRoute, useRouter } from "vue-router";

import {
    ArrowLeft,
    AlertCircle
} from "lucide-vue-next";


// UI components

import BaseButton from "@/components/ui/BaseButton.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import StatusBadge from "@/components/ui/StatusBadge.vue";
import LoadingState from "@/components/ui/LoadingState.vue";


// Project components

import ProjectDetails from
    "@/components/projects-comps/project-details.vue";

import ProjectMedia from
    "@/components/projects-comps/project-media.vue";

import ProjectActions from
    "@/components/projects-comps/project-actions.vue";


// Store

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


const route = useRoute();

const router = useRouter();

const featuredStore = useFeaturedProjectsStore();


const errorMsg = ref("");


// Current project

const project = computed(() => {

    const selected = featuredStore.selectedProject;

    if (!selected || selected.id !== route.params.id) {

        return null;

    }

    return selected;

});


// Retrieve project

async function loadProject(): Promise<void> {

    errorMsg.value = "";

    const id = route.params.id;


    if (typeof id !== "string" || !id.trim()) {

        errorMsg.value = "Invalid project ID.";

        return;

    }


    try {

        await featuredStore.getFeaturedProject(id);

    } catch (error: unknown) {

        errorMsg.value =
            error instanceof Error
                ? error.message
                : "Unable to retrieve project.";

    }

}


// Navigation

async function goToDashboard(): Promise<void> {

    await router.push({

        name: "dashboard"

    });

}


// Formatting

function formatDate(value: string): string {

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {

        return "—";

    }

    return new Intl.DateTimeFormat("en-GB", {

        day: "numeric",

        month: "short",

        year: "numeric"

    }).format(date);

}


// Retrieve whenever route changes

watch(

    () => route.params.id,

    () => {

        void loadProject();

    },

    {
        immediate: true
    }

);

</script>


<template>

    <main class="flex min-w-0 flex-col gap-6">

        <!-- Navigation -->

        <div>

            <BaseButton
                variant="ghost"
                size="sm"
                @click="goToDashboard"
            >

                <template #icon>

                    <ArrowLeft :size="17" />

                </template>

                Back to dashboard

            </BaseButton>

        </div>


        <!-- Loading -->

        <BaseCard v-if="featuredStore.isLoading">

            <LoadingState message="Loading project..." />

        </BaseCard>


        <!-- Error -->

        <BaseCard v-else-if="errorMsg || !project">

            <div
                role="alert"
                class="
                    flex flex-col items-center
                    gap-4 px-4 py-12 text-center
                "
            >

                <div
                    class="
                        flex size-12 items-center
                        justify-center rounded-card
                        bg-danger-soft text-danger
                    "
                >

                    <AlertCircle :size="24" />

                </div>


                <h2 class="text-lg font-semibold text-ink">

                    Unable to load project

                </h2>


                <p class="text-sm text-muted">

                    {{ errorMsg || "Project not found." }}

                </p>


                <BaseButton
                    variant="secondary"
                    @click="loadProject"
                >

                    Try again

                </BaseButton>

            </div>

        </BaseCard>


        <!-- Project workspace -->

        <template v-else>

            <!-- Page heading -->

            <header
                class="
                    flex flex-col gap-4
                    sm:flex-row sm:items-start
                    sm:justify-between
                "
            >

                <div class="min-w-0">

                    <h1
                        class="
                            break-words font-display
                            text-2xl font-bold tracking-tight
                            text-ink sm:text-3xl
                        "
                    >

                        {{ project.title }}

                    </h1>


                    <p class="mt-2 text-sm leading-6 text-muted">

                        Manage project information,
                        media and visibility.

                    </p>

                </div>


                <div class="shrink-0">

                    <StatusBadge :status="project.status" />

                </div>

            </header>


            <!-- Workspace columns -->

            <div
                class="
                    grid min-w-0 grid-cols-1
                    items-start gap-6
                    xl:grid-cols-[minmax(0,1fr)_300px]
                "
            >

                <!-- Main content -->

                <div class="flex min-w-0 flex-col gap-6">

                    <ProjectDetails
                        :key="`details-${project.id}`"
                        :project="project"
                    />


                    <ProjectMedia
                        :key="`media-${project.id}`"
                        :project="project"
                    />

                </div>


                <!-- Management sidebar -->

                <aside
                    class="flex min-w-0 flex-col gap-6"
                    aria-label="Project management"
                >

                    <BaseCard>

                        <h2 class="text-base font-semibold text-ink">

                            Project activity

                        </h2>


                        <dl class="mt-5 flex flex-col gap-4">

                            <div
                                class="
                                    flex flex-wrap
                                    justify-between gap-2
                                "
                            >

                                <dt class="text-sm text-muted">

                                    Created

                                </dt>


                                <dd class="text-sm font-medium text-ink">

                                    {{ formatDate(project.createdAt) }}

                                </dd>

                            </div>


                            <div class="border-t border-line" />


                            <div
                                class="
                                    flex flex-wrap
                                    justify-between gap-2
                                "
                            >

                                <dt class="text-sm text-muted">

                                    Last updated

                                </dt>


                                <dd class="text-sm font-medium text-ink">

                                    {{ formatDate(project.updatedAt) }}

                                </dd>

                            </div>

                        </dl>

                    </BaseCard>


                    <ProjectActions
                        :key="`actions-${project.id}`"
                        :project="project"
                        @deleted="goToDashboard"
                    />

                </aside>

            </div>

        </template>

    </main>

</template>