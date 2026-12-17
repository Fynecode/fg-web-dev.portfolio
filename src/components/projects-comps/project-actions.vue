<script setup lang="ts">

import { computed, ref } from "vue";

import {
    Globe,
    EyeOff,
    Trash2
} from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseCard from "@/components/ui/BaseCard.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import StatusBadge from "@/components/ui/StatusBadge.vue";
import ConfirmationDialog from
    "@/components/ui/ConfirmationDialog.vue";


// Store

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


// Types

import type { FeaturedProject } from
    "@/features/featured/featured.types";


const props = defineProps<{

    project: FeaturedProject;

}>();


const emit = defineEmits<{

    deleted: [];

}>();


const featuredStore = useFeaturedProjectsStore();

const toast = useToast();


// Operation state

const isChangingVisibility = ref(false);

const isDeleting = ref(false);

const deleteConfirmationOpen = ref(false);


// Publication state

const isPublished = computed(

    () => props.project.status === "published"

);


// Delete confirmation

const deleteDescription = computed(() =>

    `Permanently delete "${props.project.title}"? ` +

    "This will also remove its associated media. " +

    "This action cannot be undone."

);


// Publish or unpublish

async function togglePublication(): Promise<void> {

    if (featuredStore.isUpdating) return;


    isChangingVisibility.value = true;


    try {

        if (isPublished.value) {

            await featuredStore.unpublishFeaturedProject(

                props.project.id

            );


            toast.success("Project unpublished.");

        } else {

            await featuredStore.publishFeaturedProject(

                props.project.id

            );


            toast.success("Project published.");

        }

    } catch (error: unknown) {

        toast.error(

            error instanceof Error

                ? error.message

                : "Unable to change publication status."

        );

    } finally {

        isChangingVisibility.value = false;

    }

}


// Request deletion

function requestDeletion(): void {

    if (featuredStore.isUpdating) return;


    deleteConfirmationOpen.value = true;

}


// Confirm deletion

async function deleteProject(): Promise<void> {

    if (
        featuredStore.isUpdating ||
        isDeleting.value
    ) {

        return;

    }


    isDeleting.value = true;


    try {

        await featuredStore.deleteFeaturedProject(

            props.project.id

        );


        deleteConfirmationOpen.value = false;


        toast.success("Project deleted.");


        emit("deleted");

    } catch (error: unknown) {

        toast.error(

            error instanceof Error

                ? error.message

                : "Unable to delete project."

        );

    } finally {

        isDeleting.value = false;

    }

}

</script>


<template>

    <div class="flex min-w-0 flex-col gap-6">

        <!-- Publication card -->

        <BaseCard>

            <div class="flex flex-col gap-4">

                <h2 class="text-base font-semibold text-ink">

                    Visibility

                </h2>


                <div>

                    <StatusBadge :status="project.status" />

                </div>


                <p class="text-sm leading-6 text-muted">

                    {{

                        isPublished

                            ? "This project is currently visible on your public website."

                            : "This project is a draft and is not visible on your public website."

                    }}

                </p>


                <BaseButton
                    :variant="
                        isPublished
                            ? 'secondary'
                            : 'primary'
                    "
                    :disabled="featuredStore.isUpdating"
                    :loading="isChangingVisibility"
                    loading-text="Updating..."
                    block
                    @click="togglePublication"
                >

                    <template #icon>

                        <EyeOff
                            v-if="isPublished"
                            :size="17"
                        />


                        <Globe
                            v-else
                            :size="17"
                        />

                    </template>


                    {{

                        isPublished

                            ? "Unpublish project"

                            : "Publish project"

                    }}

                </BaseButton>

            </div>

        </BaseCard>


        <!-- Destructive actions -->

        <BaseCard class="border-danger/20">

            <div class="flex flex-col gap-4">

                <h2 class="text-base font-semibold text-danger">

                    Danger zone

                </h2>


                <p class="text-sm leading-6 text-muted">

                    Permanently delete this project
                    and its associated media.

                    This action cannot be undone.

                </p>


                <BaseButton
                    variant="danger"
                    block
                    :disabled="featuredStore.isUpdating"
                    @click="requestDeletion"
                >

                    <template #icon>

                        <Trash2 :size="17" />

                    </template>

                    Delete project

                </BaseButton>

            </div>

        </BaseCard>


        <!-- Deletion confirmation -->

        <ConfirmationDialog
            v-model="deleteConfirmationOpen"
            title="Delete project?"
            :description="deleteDescription"
            confirm-text="Delete project"
            loading-text="Deleting..."
            :loading="isDeleting"
            @confirm="deleteProject"
        />

    </div>

</template>