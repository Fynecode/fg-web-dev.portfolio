
<script setup lang="ts">

import { ref, onMounted } from "vue";

import { useRouter } from "vue-router";

import {
    Eye,
    Plus,
    Loader2,
    RefreshCw
} from "lucide-vue-next";

import AdminNav from "@/components/admin-nav.vue";

import CreateProject from
    "@/components/projects-comps/create-project.vue";

import { useAdminStore } from
    "@/features/admin/admin.store";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

import { SERVICE_TYPE_LABELS } from
    "@/features/featured/featured.constants";

import type {
    FeaturedProject,
    FeaturedProjectId,
    FeaturedProjectStatus,
    FeaturedProjectServiceType,
    FeaturedProjectFilters
} from "@/features/featured/featured.types";


const router = useRouter();

const adminStore = useAdminStore();

const featuredStore = useFeaturedProjectsStore();


const newProject = ref(false);

const errorMsg = ref("");

const statusFilter = ref<FeaturedProjectStatus | "">(
    featuredStore.filters.status ?? ""
);

const serviceTypeFilter = ref<
    FeaturedProjectServiceType | ""
>(
    featuredStore.filters.serviceType ?? ""
);


// Load projects

async function loadProjects(force = false): Promise<void> {

    errorMsg.value = "";


    try {

        await featuredStore.getAllFeaturedProjects(force);

    } catch (error: unknown) {

        errorMsg.value =
            error instanceof Error
                ? error.message
                : "Unable to retrieve projects.";

    }

}


// Navigation

async function viewProject(
    id: FeaturedProjectId
): Promise<void> {

    await router.push({

        name: "projects/featured/:id",

        params: { id }

    });

}


async function handleProjectCreated(
    project: FeaturedProject
): Promise<void> {

    newProject.value = false;

    await viewProject(project.id);

}


// Filters

function applyFilters(): void {

    const filters: FeaturedProjectFilters = {};


    if (statusFilter.value) {

        filters.status = statusFilter.value;

    }


    if (serviceTypeFilter.value) {

        filters.serviceType = serviceTypeFilter.value;

    }


    featuredStore.setFilters(filters);

}


function resetFilters(): void {

    statusFilter.value = "";

    serviceTypeFilter.value = "";

    featuredStore.clearFilters();

}


// Date formatting

function formatDate(value: string): string {

    const date = new Date(value);


    return Number.isNaN(date.getTime())

        ? "-"

        : date.toLocaleDateString();

}


onMounted(() => {

    void loadProjects();

});

</script>


<template>

    <AdminNav />


    <main
        class="dashboard-view w-full min-h-screen flex flex-col items-center max-sm:px-4 p-12 pt-20 text-white gap-10"
        aria-label="Dashboard"
    >

        <header class="w-full text-center">

            <h1 class="text-4xl max-sm:text-xl">

                Welcome back {{ adminStore.profile?.name }}

            </h1>

        </header>


        <section
            class="w-[80%] max-sm:w-full max-md:w-[90%] flex flex-col gap-5"
            aria-label="Featured projects"
        >

            <!-- Section header -->

            <div class="flex flex-wrap items-center justify-between gap-4">

                <h2 class="text-xl font-semibold">

                    Featured projects

                </h2>


                <div class="flex items-center gap-3">

                    <button
                        type="button"
                        title="Refresh projects"
                        aria-label="Refresh projects"
                        :disabled="featuredStore.isLoading || featuredStore.isUpdating"
                        class="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-50 cursor-pointer"
                        @click="loadProjects(true)"
                    >

                        <RefreshCw
                            class="size-4"
                            :class="{ 'animate-spin': featuredStore.isLoading }"
                        />

                    </button>


                    <button
                        type="button"
                        class="flex items-center gap-2 bg-[#0584d8] hover:bg-[#0584d8]/80 rounded-lg px-4 py-2 cursor-pointer"
                        @click="newProject = true"
                    >

                        <Plus class="size-4" />

                        New project

                    </button>

                </div>

            </div>


            <!-- Filters -->

            <div class="flex flex-wrap items-center gap-3">

                <select
                    v-model="statusFilter"
                    aria-label="Filter by status"
                    class="filter-input"
                    @change="applyFilters"
                >

                    <option value="">All statuses</option>

                    <option value="draft">Draft</option>

                    <option value="published">Published</option>

                </select>


                <select
                    v-model="serviceTypeFilter"
                    aria-label="Filter by service type"
                    class="filter-input"
                    @change="applyFilters"
                >

                    <option value="">All services</option>

                    <option
                        v-for="(label, value) in SERVICE_TYPE_LABELS"
                        :key="value"
                        :value="value"
                    >

                        {{ label }}

                    </option>

                </select>


                <button
                    v-if="statusFilter || serviceTypeFilter"
                    type="button"
                    class="text-sm text-white/60 hover:text-white cursor-pointer"
                    @click="resetFilters"
                >

                    Clear filters

                </button>

            </div>


            <!-- Loading state -->

            <div
                v-if="featuredStore.isLoading"
                class="flex flex-col items-center gap-3 py-12 text-white/60"
            >

                <Loader2 class="size-8 animate-spin" />

                <p>Loading projects...</p>

            </div>


            <!-- Error state -->

            <div
                v-else-if="errorMsg"
                class="flex flex-col items-center gap-4 py-12 text-center"
            >

                <p class="text-red-400">

                    {{ errorMsg }}

                </p>

                <button
                    type="button"
                    class="bg-white/10 rounded-lg px-4 py-2 hover:bg-white/20 cursor-pointer"
                    @click="loadProjects(true)"
                >

                    Try again

                </button>

            </div>


            <!-- Empty state -->

            <div
                v-else-if="featuredStore.filteredProjects.length === 0"
                class="text-center py-12 text-white/60"
            >

                <p v-if="featuredStore.totalProjects === 0">

                    No projects found. Create your first project.

                </p>

                <p v-else>

                    No projects match the selected filters.

                </p>

            </div>


            <!-- Project collection -->

            <template v-else>

                <!-- Desktop table -->

                <div class="hidden sm:block w-full overflow-x-auto">

                    <table class="w-full border-collapse">

                        <thead>

                            <tr class="text-left text-white/70 border-b border-white/10">

                                <th class="py-3 px-3">Title</th>

                                <th class="py-3 px-3">Service type</th>

                                <th class="py-3 px-3">Status</th>

                                <th class="py-3 px-3">Created</th>

                                <th class="py-3 px-3">Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            <tr
                                v-for="project in featuredStore.filteredProjects"
                                :key="project.id"
                                class="border-b border-white/5 hover:bg-white/5 transition"
                            >

                                <td class="py-3 px-3 font-semibold">

                                    {{ project.title }}

                                </td>

                                <td class="py-3 px-3 text-sm">

                                    {{ SERVICE_TYPE_LABELS[project.serviceType] }}

                                </td>

                                <td class="py-3 px-3 capitalize">

                                    {{ project.status }}

                                </td>

                                <td class="py-3 px-3">

                                    {{ formatDate(project.createdAt) }}

                                </td>

                                <td class="py-3 px-3">

                                    <button
                                        type="button"
                                        class="bg-white/10 hover:bg-white/20 px-3 py-1 rounded flex items-center gap-2 cursor-pointer"
                                        @click="viewProject(project.id)"
                                    >

                                        <Eye class="size-4" />

                                        View

                                    </button>

                                </td>

                            </tr>

                        </tbody>

                    </table>

                </div>


                <!-- Mobile cards -->

                <div class="flex flex-col gap-3 sm:hidden">

                    <article
                        v-for="project in featuredStore.filteredProjects"
                        :key="project.id"
                        class="bg-white/5 border border-white/10 rounded-lg p-4 flex flex-col gap-4"
                    >

                        <header class="flex items-start justify-between gap-4">

                            <h3 class="font-semibold">

                                {{ project.title }}

                            </h3>

                            <button
                                type="button"
                                class="bg-white/10 rounded px-3 py-1 flex items-center gap-2"
                                @click="viewProject(project.id)"
                            >

                                <Eye class="size-4" />

                                View

                            </button>

                        </header>


                        <div class="grid grid-cols-2 gap-3 text-sm">

                            <div>

                                <p class="text-white/60">

                                    Service type

                                </p>

                                <p>

                                    {{ SERVICE_TYPE_LABELS[project.serviceType] }}

                                </p>

                            </div>


                            <div>

                                <p class="text-white/60">

                                    Status

                                </p>

                                <p class="capitalize">

                                    {{ project.status }}

                                </p>

                            </div>


                            <div class="col-span-2">

                                <p class="text-white/60">

                                    Created

                                </p>

                                <p>

                                    {{ formatDate(project.createdAt) }}

                                </p>

                            </div>

                        </div>

                    </article>

                </div>


                <p class="text-sm text-white/50">

                    Showing {{ featuredStore.filteredProjects.length }}
                    of {{ featuredStore.totalProjects }} projects

                </p>

            </template>

        </section>


        <Teleport to="body">

            <CreateProject
                v-if="newProject"
                @close="newProject = false"
                @created="handleProjectCreated"
            />

        </Teleport>

    </main>

</template>


<style scoped>

.filter-input {

    background: rgba(255, 255, 255, 0.1);

    border: 1px solid rgba(255, 255, 255, 0.1);

    border-radius: 6px;

    padding: 8px 12px;

    color: white;

    font-size: 14px;

}

.filter-input option {

    background: #020320;

    color: white;

}

</style>