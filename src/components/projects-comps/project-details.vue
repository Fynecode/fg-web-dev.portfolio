
<script setup lang="ts">

import { ref, reactive, computed } from "vue";

import { Pencil, Loader2 } from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

import { SERVICE_TYPE_LABELS } from
    "@/features/featured/featured.constants";

import type {
    FeaturedProject,
    FeaturedProjectServiceType,
    UpdateFeaturedProjectInput
} from "@/features/featured/featured.types";


const props = defineProps<{

    project: FeaturedProject;

}>();


const featuredStore = useFeaturedProjectsStore();

const toast = useToast();

const isEditing = ref(false);


const form = reactive({

    title: "",

    description: "",

    link: "",

    serviceType:
        "business_website" as FeaturedProjectServiceType

});


// Determine which fields have changed

const changes = computed<UpdateFeaturedProjectInput>(() => {

    const input: UpdateFeaturedProjectInput = {};


    const title = form.title.trim();

    const description =
        form.description.trim() || null;

    const link =
        form.link.trim() || null;


    if (title !== props.project.title) {

        input.title = title;

    }


    if (description !== props.project.description) {

        input.description = description;

    }


    if (link !== props.project.link) {

        input.link = link;

    }


    if (form.serviceType !== props.project.serviceType) {

        input.serviceType = form.serviceType;

    }


    return input;

});


const isDirty = computed(
    () => Object.keys(changes.value).length > 0
);


// Editing

function startEditing(): void {

    form.title = props.project.title;

    form.description = props.project.description ?? "";

    form.link = props.project.link ?? "";

    form.serviceType = props.project.serviceType;


    isEditing.value = true;

}


function cancelEditing(): void {

    isEditing.value = false;

}


// Save changes

async function saveChanges(): Promise<void> {

    if (
        featuredStore.isUpdating ||
        !isDirty.value
    ) {
        return;
    }


    if (!form.title.trim()) {

        toast.error("Project title is required.");

        return;

    }


    try {

        await featuredStore.updateFeaturedProject(

            props.project.id,

            changes.value

        );


        isEditing.value = false;

        toast.success("Project details updated.");

    } catch (error: unknown) {

        toast.error(
            error instanceof Error
                ? error.message
                : "Unable to update project."
        );

    }

}


function formatDate(value: string): string {

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString();

}

</script>


<template>

    <section class="rounded-xl border border-white/10 bg-white/5 p-6 space-y-6">

        <header class="flex items-center justify-between gap-4">

            <h2 class="text-xl font-semibold">

                Project details

            </h2>


            <button
                v-if="!isEditing"
                type="button"
                :disabled="featuredStore.isUpdating"
                class="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-lg px-3 py-2 cursor-pointer disabled:opacity-50"
                @click="startEditing"
            >

                <Pencil class="size-4" />

                Edit

            </button>

        </header>


        <!-- View mode -->

        <div v-if="!isEditing" class="space-y-5">

            <div>

                <p class="text-sm text-white/50">Title</p>

                <h3 class="text-2xl font-semibold">

                    {{ project.title }}

                </h3>

            </div>


            <div>

                <p class="text-sm text-white/50">Description</p>

                <p class="whitespace-pre-wrap">

                    {{ project.description || "No description provided." }}

                </p>

            </div>


            <div>

                <p class="text-sm text-white/50">Service type</p>

                <p>

                    {{ SERVICE_TYPE_LABELS[project.serviceType] }}

                </p>

            </div>


            <div>

                <p class="text-sm text-white/50">Project link</p>

                <a
                    v-if="project.link"
                    :href="project.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-blue-400 hover:underline break-all"
                >

                    {{ project.link }}

                </a>

                <p v-else>No link provided.</p>

            </div>


            <div class="grid grid-cols-2 gap-4">

                <div>

                    <p class="text-sm text-white/50">Created</p>

                    <p>{{ formatDate(project.createdAt) }}</p>

                </div>

                <div>

                    <p class="text-sm text-white/50">Last updated</p>

                    <p>{{ formatDate(project.updatedAt) }}</p>

                </div>

            </div>

        </div>


        <!-- Edit mode -->

        <form
            v-else
            class="space-y-5"
            @submit.prevent="saveChanges"
        >

            <fieldset
                :disabled="featuredStore.isUpdating"
                class="space-y-5 disabled:opacity-60"
            >

                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">Title</span>

                    <input
                        v-model="form.title"
                        type="text"
                        class="project-input"
                        required
                    />

                </label>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">Description</span>

                    <textarea
                        v-model="form.description"
                        rows="5"
                        class="project-input resize-y"
                    />

                </label>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">Service type</span>

                    <select
                        v-model="form.serviceType"
                        class="project-input"
                        required
                    >

                        <option
                            v-for="(label, value) in SERVICE_TYPE_LABELS"
                            :key="value"
                            :value="value"
                        >

                            {{ label }}

                        </option>

                    </select>

                </label>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">Project link</span>

                    <input
                        v-model="form.link"
                        type="url"
                        class="project-input"
                        placeholder="https://example.com"
                    />

                </label>

            </fieldset>


            <div class="flex justify-end gap-3">

                <button
                    type="button"
                    :disabled="featuredStore.isUpdating"
                    class="px-4 py-2 rounded-lg bg-white/10 cursor-pointer disabled:opacity-50"
                    @click="cancelEditing"
                >

                    Cancel

                </button>


                <button
                    type="submit"
                    :disabled="!isDirty || featuredStore.isUpdating"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0584d8] cursor-pointer disabled:opacity-50"
                >

                    <Loader2
                        v-if="featuredStore.isUpdating"
                        class="size-4 animate-spin"
                    />

                    Save changes

                </button>

            </div>

        </form>

    </section>

</template>


<style scoped>

.project-input {

    width: 100%;
    padding: 10px 12px;

    background: rgba(255, 255, 255, 0.1);

    border: 1px solid rgba(255, 255, 255, 0.15);

    border-radius: 6px;

    color: white;

}

.project-input:focus {

    outline: none;

    border-color: #0584d8;

}

.project-input option {

    background: #020320;

    color: white;

}

</style>
