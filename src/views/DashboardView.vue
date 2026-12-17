<script setup lang="ts">

import { computed, ref, onMounted } from "vue";

import { useRouter } from "vue-router";

import {
    FolderKanban,
    CheckCircle2,
    FileText,
    Plus,
    RefreshCw,
    ChevronRight,
    AlertCircle,
    ImageIcon,
    Video,
    FilterX
} from "lucide-vue-next";


// UI components

import BaseButton from "@/components/ui/BaseButton.vue";
import BaseCard from "@/components/ui/BaseCard.vue";
import BaseSelect from "@/components/ui/BaseSelect.vue";
import StatusBadge from "@/components/ui/StatusBadge.vue";
import LoadingState from "@/components/ui/LoadingState.vue";
import EmptyState from "@/components/ui/EmptyState.vue";


// Dashboard components

import DashboardStatCard from
    "@/components/dashboard/DashboardStatCard.vue";

import CreateProject from
    "@/components/projects-comps/create-project.vue";


// Stores

import { useAdminStore } from
    "@/features/admin/admin.store";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


// Types and constants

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


// Administrator

const firstName = computed(() => {

    return adminStore.profile?.name
        ?.trim()
        .split(/\s+/)[0] || "Administrator";

});


// Filter options

const statusOptions = [

    {
        value: "",
        label: "All statuses"
    },

    {
        value: "published",
        label: "Published"
    },

    {
        value: "draft",
        label: "Draft"
    }

];


const serviceTypeOptions = [

    {
        value: "",
        label: "All service types"
    },

    ...Object.entries(SERVICE_TYPE_LABELS).map(
        ([value, label]) => ({
            value,
            label
        })
    )

];


// Filter state

const statusFilter = computed<string>({

    get: () => featuredStore.filters.status ?? "",

    set: (value) => {

        const filters: FeaturedProjectFilters = {
            ...featuredStore.filters
        };


        if (value) {

            filters.status = value as FeaturedProjectStatus;

        } else {

            delete filters.status;

        }


        featuredStore.setFilters(filters);

    }

});


const serviceTypeFilter = computed<string>({

    get: () => featuredStore.filters.serviceType ?? "",

    set: (value) => {

        const filters: FeaturedProjectFilters = {
            ...featuredStore.filters
        };


        if (value) {

            filters.serviceType =
                value as FeaturedProjectServiceType;

        } else {

            delete filters.serviceType;

        }


        featuredStore.setFilters(filters);

    }

});


const hasActiveFilters = computed(() => {

    return !!(
        statusFilter.value ||
        serviceTypeFilter.value
    );

});


function resetFilters(): void {

    featuredStore.setFilters({});

}


// Loading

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

function viewProject(id: FeaturedProjectId): void {

    void router.push({

        name: "projects/featured/:id",

        params: { id }

    });

}


function handleProjectCreated(project: FeaturedProject): void {

    newProject.value = false;

    viewProject(project.id);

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


function getThumbnail(project: FeaturedProject): string | null {

    return project.media.image?.url
        ?? project.media.video?.thumbnail.url
        ?? null;

}


onMounted(() => {

    void loadProjects();

});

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

                Welcome back, {{ firstName }}.

            </h1>


            <p class="mt-2 text-sm leading-6 text-muted">

                Manage the projects displayed on your website.

            </p>

        </header>


        <!-- Summary cards -->

        <section
            aria-label="Project overview"
            class="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >

            <DashboardStatCard
                label="Total projects"
                :value="featuredStore.totalProjects"
                :loading="featuredStore.isLoading"
            >

                <template #icon>

                    <FolderKanban :size="21" />

                </template>

            </DashboardStatCard>


            <DashboardStatCard
                label="Published"
                variant="success"
                :value="featuredStore.publishedCount"
                :loading="featuredStore.isLoading"
            >

                <template #icon>

                    <CheckCircle2 :size="21" />

                </template>

            </DashboardStatCard>


            <DashboardStatCard
                label="Drafts"
                variant="neutral"
                :value="featuredStore.draftCount"
                :loading="featuredStore.isLoading"
            >

                <template #icon>

                    <FileText :size="21" />

                </template>

            </DashboardStatCard>

        </section>


        <!-- Featured projects -->

        <BaseCard padding="none">

            <section aria-labelledby="projects-heading">

                <!-- Section heading -->

                <header
                    class="
                        flex flex-col gap-4
                        px-5 pt-6 sm:px-6
                        md:flex-row md:items-center
                        md:justify-between
                    "
                >

                    <div>

                        <h2
                            id="projects-heading"
                            class="text-xl font-semibold text-ink"
                        >

                            Featured projects

                        </h2>


                        <p class="mt-1 text-sm text-muted">

                            Create, update and publish your projects.

                        </p>

                    </div>


                    <BaseButton
                        @click="newProject = true"
                    >

                        <template #icon>

                            <Plus :size="18" />

                        </template>

                        New project

                    </BaseButton>

                </header>


                <!-- Filtering controls -->

                <div
                    class="
                        flex flex-col gap-3
                        px-5 py-5 sm:px-6
                        md:flex-row md:flex-wrap
                        md:items-center
                    "
                >

                    <BaseSelect
                        v-model="statusFilter"
                        :options="statusOptions"
                        aria-label="Filter by status"
                        class="md:w-40"
                    />


                    <BaseSelect
                        v-model="serviceTypeFilter"
                        :options="serviceTypeOptions"
                        aria-label="Filter by service type"
                        class="md:w-56"
                    />


                    <BaseButton
                        v-if="hasActiveFilters"
                        variant="ghost"
                        @click="resetFilters"
                    >

                        <template #icon>

                            <FilterX :size="16" />

                        </template>

                        Clear filters

                    </BaseButton>


                    <div class="md:ml-auto">

                        <BaseButton
                            variant="secondary"
                            :loading="featuredStore.isLoading"
                            loading-text="Refreshing..."
                            @click="loadProjects(true)"
                        >

                            <template #icon>

                                <RefreshCw :size="16" />

                            </template>

                            Refresh

                        </BaseButton>

                    </div>

                </div>


                <!-- Loading state -->

                <LoadingState
                    v-if="featuredStore.isLoading"
                    message="Loading projects..."
                />


                <!-- Error state -->

                <div
                    v-else-if="errorMsg"
                    class="
                        flex flex-col items-center gap-4
                        px-6 py-14 text-center
                    "
                    role="alert"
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


                    <div>

                        <h3 class="font-semibold text-ink">

                            Unable to load projects

                        </h3>

                        <p class="mt-2 text-sm text-muted">

                            {{ errorMsg }}

                        </p>

                    </div>


                    <BaseButton
                        variant="secondary"
                        @click="loadProjects(true)"
                    >

                        Try again

                    </BaseButton>

                </div>


                <!-- Empty state -->

                <EmptyState
                    v-else-if="!featuredStore.filteredProjects.length"
                    :title="
                        hasActiveFilters
                            ? 'No matching projects'
                            : 'No projects yet'
                    "
                    :description="
                        hasActiveFilters
                            ? 'Try adjusting your filters.'
                            : 'Create your first featured project to get started.'
                    "
                >

                    <template #action>

                        <BaseButton
                            v-if="hasActiveFilters"
                            variant="secondary"
                            @click="resetFilters"
                        >

                            Clear filters

                        </BaseButton>


                        <BaseButton
                            v-else
                            @click="newProject = true"
                        >

                            <template #icon>

                                <Plus :size="17" />

                            </template>

                            Create project

                        </BaseButton>

                    </template>

                </EmptyState>


                <!-- Projects table -->

                <template v-else>

                    <div
                        class="
                            overflow-x-auto
                            border-y border-line
                        "
                    >

                        <table
                            class="
                                w-full min-w-[740px]
                                border-collapse text-left
                            "
                        >

                            <thead class="bg-panel">

                                <tr
                                    class="
                                        text-xs font-semibold
                                        text-muted
                                    "
                                >

                                    <th
                                        scope="col"
                                        class="px-6 py-3"
                                    >
                                        Project
                                    </th>

                                    <th
                                        scope="col"
                                        class="px-4 py-3"
                                    >
                                        Service type
                                    </th>

                                    <th
                                        scope="col"
                                        class="px-4 py-3"
                                    >
                                        Status
                                    </th>

                                    <th
                                        scope="col"
                                        class="px-4 py-3"
                                    >
                                        Updated
                                    </th>

                                    <th
                                        scope="col"
                                        class="px-6 py-3 text-right"
                                    >
                                        Action
                                    </th>

                                </tr>

                            </thead>


                            <tbody class="divide-y divide-line">

                                <tr
                                    v-for="project in featuredStore.filteredProjects"
                                    :key="project.id"
                                    class="
                                        transition-colors
                                        hover:bg-panel/50
                                    "
                                >

                                    <!-- Project identity -->

                                    <td class="px-6 py-4">

                                        <div
                                            class="
                                                flex items-center gap-3
                                            "
                                        >

                                            <div
                                                class="
                                                    relative flex size-11
                                                    shrink-0 items-center
                                                    justify-center overflow-hidden
                                                    rounded-control
                                                    bg-brand-soft
                                                    text-brand-purple
                                                "
                                            >

                                                <img
                                                    v-if="getThumbnail(project)"
                                                    :src="getThumbnail(project) ?? ''"
                                                    alt=""
                                                    loading="lazy"
                                                    class="
                                                        size-full
                                                        object-cover
                                                    "
                                                />


                                                <ImageIcon
                                                    v-else
                                                    :size="20"
                                                    aria-hidden="true"
                                                />


                                                <div
                                                    v-if="project.media.video"
                                                    class="
                                                        absolute bottom-0.5
                                                        right-0.5 rounded
                                                        bg-ink/80 p-0.5
                                                        text-white
                                                    "
                                                >

                                                    <Video :size="11" />

                                                </div>

                                            </div>


                                            <div class="min-w-0">

                                                <RouterLink
                                                    :to="{
                                                        name: 'projects/featured/:id',
                                                        params: {
                                                            id: project.id
                                                        }
                                                    }"
                                                    class="
                                                        block max-w-56 truncate
                                                        text-sm font-semibold
                                                        text-ink
                                                        hover:text-brand-purple
                                                    "
                                                >

                                                    {{ project.title }}

                                                </RouterLink>

                                            </div>

                                        </div>

                                    </td>


                                    <!-- Service type -->

                                    <td
                                        class="
                                            px-4 py-4
                                            text-sm text-muted
                                        "
                                    >

                                        {{ SERVICE_TYPE_LABELS[project.serviceType] }}

                                    </td>


                                    <!-- Status -->

                                    <td class="px-4 py-4">

                                        <StatusBadge
                                            :status="project.status"
                                        />

                                    </td>


                                    <!-- Updated date -->

                                    <td
                                        class="
                                            whitespace-nowrap
                                            px-4 py-4
                                            text-sm text-muted
                                        "
                                    >

                                        {{ formatDate(project.updatedAt) }}

                                    </td>


                                    <!-- View project -->

                                    <td class="px-6 py-4 text-right">

                                        <BaseButton
                                            variant="ghost"
                                            size="sm"
                                            :aria-label="`View ${project.title}`"
                                            @click="viewProject(project.id)"
                                        >

                                            View

                                            <template #trailing-icon>

                                                <ChevronRight :size="15" />

                                            </template>

                                        </BaseButton>

                                    </td>

                                </tr>

                            </tbody>

                        </table>

                    </div>


                    <!-- Table footer -->

                    <footer class="px-6 py-4">

                        <p class="text-xs text-muted">

                            Showing
                            {{ featuredStore.filteredProjects.length }}
                            of
                            {{ featuredStore.totalProjects }}
                            projects

                        </p>

                    </footer>

                </template>

            </section>

        </BaseCard>


        <!-- Existing project creation modal -->

        <CreateProject
            v-if="newProject"
            @close="newProject = false"
            @created="handleProjectCreated"
        />

    </main>

</template>