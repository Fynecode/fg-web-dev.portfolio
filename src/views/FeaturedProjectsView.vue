<script setup lang="ts">

import { ref, watch } from "vue";

import { useRoute, useRouter } from "vue-router";

import {
    ArrowLeft,
    Loader2
} from "lucide-vue-next";

import ProjectDetails from
    "@/components/projects-comps/project-details.vue";

import ProjectMedia from
    "@/components/projects-comps/project-media.vue";

import ProjectActions from
    "@/components/projects-comps/project-actions.vue";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


const route = useRoute();

const router = useRouter();

const featuredStore = useFeaturedProjectsStore();


const errorMsg = ref("");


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


// Retrieve whenever the route ID changes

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

    <main class="min-h-screen w-full text-white p-4 pt-20 lg:p-10">

        <div class="mx-auto w-full max-w-5xl flex flex-col gap-8">

            <!-- Navigation -->

            <header class="flex items-center justify-between">

                <button
                    type="button"
                    class="px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 transition flex items-center gap-2 cursor-pointer"
                    @click="goToDashboard"
                >

                    <ArrowLeft class="size-4" />

                    Dashboard

                </button>

            </header>


            <!-- Loading -->

            <div
                v-if="featuredStore.isLoading"
                class="flex flex-col items-center justify-center gap-4 py-20 text-white/60"
            >

                <Loader2 class="size-8 animate-spin" />

                <p>Loading project...</p>

            </div>


            <!-- Error -->

            <div
                v-else-if="errorMsg"
                class="flex flex-col items-center gap-4 py-20"
            >

                <p class="text-red-400 text-center">

                    {{ errorMsg }}

                </p>

                <button
                    type="button"
                    class="px-4 py-2 rounded-md bg-white/10 hover:bg-white/20 cursor-pointer"
                    @click="loadProject"
                >

                    Try again

                </button>

            </div>


            <!-- Project -->

            <template v-else-if="featuredStore.selectedProject">

                <ProjectDetails
                    :key="featuredStore.selectedProject.id"
                    :project="featuredStore.selectedProject"
                />


                <ProjectMedia
                    :key="featuredStore.selectedProject.id"
                    :project="featuredStore.selectedProject"
                />


                <ProjectActions
                    :project="featuredStore.selectedProject"
                    @deleted="goToDashboard"
                />

            </template>

        </div>

    </main>

</template>
