
import { defineStore } from "pinia";

import { ref, computed } from "vue";

import { featuredProjectService } from
    "./featured.service";

import type {
    FeaturedProject,
    FeaturedProjectId,
    FeaturedProjectFilters,
    CreateFeaturedProjectInput,
    UpdateFeaturedProjectInput,
    UpdateFeaturedProjectMediaInput
} from "./featured.types";


export const useFeaturedProjectsStore = defineStore(
    "featured-projects",
    () => {

        // State

        const featuredProjects = ref<FeaturedProject[]>([]);

        const selectedProjectId =
            ref<FeaturedProjectId | null>(null);

        const filters = ref<FeaturedProjectFilters>({});

        const initialized = ref(false);

        const isLoading = ref(false);

        const isUpdating = ref(false);


        // Getters

        const selectedProject = computed(() => {

            return featuredProjects.value.find(
                project =>
                    project.id === selectedProjectId.value
            ) ?? null;

        });


        const filteredProjects = computed(() => {

            return featuredProjects.value.filter(project => {

                const matchesStatus =
                    !filters.value.status ||
                    project.status === filters.value.status;

                const matchesServiceType =
                    !filters.value.serviceType ||
                    project.serviceType === filters.value.serviceType;


                return matchesStatus && matchesServiceType;

            });

        });


        const totalProjects = computed(
            () => featuredProjects.value.length
        );


        const publishedCount = computed(
            () => featuredProjects.value.filter(
                project => project.status === "published"
            ).length
        );


        const draftCount = computed(
            () => featuredProjects.value.filter(
                project => project.status === "draft"
            ).length
        );


        // State helpers

        function upsertProject(
            project: FeaturedProject
        ): void {

            const index = featuredProjects.value.findIndex(
                existing => existing.id === project.id
            );


            if (index === -1) {

                featuredProjects.value.unshift(project);

            } else {

                featuredProjects.value[index] = project;

            }

        }


        function removeProject(
            id: FeaturedProjectId
        ): void {

            featuredProjects.value =
                featuredProjects.value.filter(
                    project => project.id !== id
                );


            if (selectedProjectId.value === id) {

                selectedProjectId.value = null;

            }

        }


        function setFilters(
            value: FeaturedProjectFilters
        ): void {

            filters.value = { ...value };

        }


        function clearFilters(): void {

            filters.value = {};

        }


        function clearSelection(): void {

            selectedProjectId.value = null;

        }


        // Retrieve all projects

        async function getAllFeaturedProjects(
            force = false
        ): Promise<FeaturedProject[]> {

            if (initialized.value && !force) {

                return featuredProjects.value;

            }


            isLoading.value = true;


            try {

                const projects =
                    await featuredProjectService.getAll();


                featuredProjects.value = projects;

                initialized.value = true;


                return projects;

            } finally {

                isLoading.value = false;

            }

        }


        // Retrieve individual project

        async function getFeaturedProject(
            id: FeaturedProjectId
        ): Promise<FeaturedProject> {

            selectedProjectId.value = null;

            isLoading.value = true;


            try {

                const project =
                    await featuredProjectService.getById(id);


                upsertProject(project);

                selectedProjectId.value = project.id;


                return project;

            } finally {

                isLoading.value = false;

            }

        }


        // Create project

        async function createFeaturedProject(
            input: CreateFeaturedProjectInput
        ): Promise<FeaturedProject> {

            isUpdating.value = true;


            try {

                const project =
                    await featuredProjectService.create(input);


                upsertProject(project);


                return project;

            } finally {

                isUpdating.value = false;

            }

        }


        // Update project details

        async function updateFeaturedProject(
            id: FeaturedProjectId,
            input: UpdateFeaturedProjectInput
        ): Promise<FeaturedProject> {

            isUpdating.value = true;


            try {

                const project =
                    await featuredProjectService.update(
                        id,
                        input
                    );


                upsertProject(project);


                return project;

            } finally {

                isUpdating.value = false;

            }

        }


        // Update project media

        async function updateFeaturedProjectMedia(
            id: FeaturedProjectId,
            input: UpdateFeaturedProjectMediaInput
        ): Promise<FeaturedProject> {

            isUpdating.value = true;


            try {

                const project =
                    await featuredProjectService.updateMedia(
                        id,
                        input
                    );


                upsertProject(project);


                return project;

            } finally {

                isUpdating.value = false;

            }

        }


        // Publish project

        async function publishFeaturedProject(
            id: FeaturedProjectId
        ): Promise<FeaturedProject> {

            isUpdating.value = true;


            try {

                const project =
                    await featuredProjectService.publish(id);


                upsertProject(project);


                return project;

            } finally {

                isUpdating.value = false;

            }

        }


        // Unpublish project

        async function unpublishFeaturedProject(
            id: FeaturedProjectId
        ): Promise<FeaturedProject> {

            isUpdating.value = true;


            try {

                const project =
                    await featuredProjectService.unpublish(id);


                upsertProject(project);


                return project;

            } finally {

                isUpdating.value = false;

            }

        }


        // Delete project

        async function deleteFeaturedProject(
            id: FeaturedProjectId
        ): Promise<void> {

            isUpdating.value = true;


            try {

                await featuredProjectService.delete(id);


                removeProject(id);

            } finally {

                isUpdating.value = false;

            }

        }


        // Reset feature state

        function reset(): void {

            featuredProjects.value = [];

            selectedProjectId.value = null;

            filters.value = {};

            initialized.value = false;

            isLoading.value = false;

            isUpdating.value = false;

        }


        return {

            // State

            featuredProjects,
            selectedProjectId,
            filters,
            initialized,
            isLoading,
            isUpdating,


            // Getters

            selectedProject,
            filteredProjects,
            totalProjects,
            publishedCount,
            draftCount,


            // Actions

            getAllFeaturedProjects,
            getFeaturedProject,
            createFeaturedProject,
            updateFeaturedProject,
            updateFeaturedProjectMedia,
            publishFeaturedProject,
            unpublishFeaturedProject,
            deleteFeaturedProject,

            setFilters,
            clearFilters,
            clearSelection,
            reset

        };

    }
);