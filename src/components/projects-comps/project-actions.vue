
<script setup lang="ts">

import { computed } from "vue";

import {
    Globe,
    EyeOff,
    Trash2,
    Loader2
} from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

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


const isPublished = computed(
    () => props.project.status === "published"
);


// Publish or unpublish

async function togglePublication(): Promise<void> {

    if (featuredStore.isUpdating) {
        return;
    }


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

    }

}


// Delete

async function deleteProject(): Promise<void> {

    if (featuredStore.isUpdating) {
        return;
    }


    const confirmed = window.confirm(

        `Permanently delete "${props.project.title}"? ` +

        "This will also remove its associated media."

    );


    if (!confirmed) {
        return;
    }


    try {

        await featuredStore.deleteFeaturedProject(
            props.project.id
        );


        toast.success("Project deleted.");

        emit("deleted");

    } catch (error: unknown) {

        toast.error(
            error instanceof Error
                ? error.message
                : "Unable to delete project."
        );

    }

}

</script>


<template>

    <section class="rounded-xl border border-white/10 bg-white/5 p-6 space-y-6">

        <header class="flex items-center justify-between">

            <h2 class="text-xl font-semibold">

                Publication

            </h2>

            <Loader2
                v-if="featuredStore.isUpdating"
                class="size-5 animate-spin"
            />

        </header>


        <div class="flex flex-wrap items-center justify-between gap-4">

            <div class="space-y-2">

                <span
                    class="inline-block px-3 py-1 rounded-full text-sm"
                    :class="
                        isPublished
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-white/10 text-white/70'
                    "
                >

                    {{ isPublished ? "Published" : "Draft" }}

                </span>


                <p class="text-sm text-white/60">

                    {{
                        isPublished
                            ? "This project is available through the public API."
                            : "This project is not publicly visible."
                    }}

                </p>

            </div>


            <button
                type="button"
                :disabled="featuredStore.isUpdating"
                class="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0584d8] cursor-pointer disabled:opacity-50"
                @click="togglePublication"
            >

                <component
                    :is="isPublished ? EyeOff : Globe"
                    class="size-4"
                />

                {{ isPublished ? "Unpublish" : "Publish" }}

            </button>

        </div>


        <div class="border-t border-white/10 pt-6">

            <div class="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h3 class="font-semibold text-red-400">

                        Delete project

                    </h3>

                    <p class="text-sm text-white/60 mt-1">

                        Permanently remove this project and its media.

                    </p>

                </div>


                <button
                    type="button"
                    :disabled="featuredStore.isUpdating"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 cursor-pointer disabled:opacity-50"
                    @click="deleteProject"
                >

                    <Trash2 class="size-4" />

                    Delete project

                </button>

            </div>

        </div>

    </section>

</template>
