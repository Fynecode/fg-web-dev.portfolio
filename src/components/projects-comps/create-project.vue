
<script setup lang="ts">

import { reactive } from "vue";

import { useToast } from "vue-toastification";

import { Loader2 } from "lucide-vue-next";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

import { SERVICE_TYPE_LABELS } from
    "@/features/featured/featured.constants";

import type {
    FeaturedProject,
    FeaturedProjectServiceType
} from "@/features/featured/featured.types";


const featuredStore = useFeaturedProjectsStore();

const toast = useToast();


const emit = defineEmits<{

    close: [];

    created: [project: FeaturedProject];

}>();


const form = reactive<{

    title: string;

    description: string;

    link: string;

    serviceType: FeaturedProjectServiceType | "";

}>({

    title: "",

    description: "",

    link: "",

    serviceType: ""

});


async function handleSubmit(): Promise<void> {

    if (featuredStore.isUpdating) {
        return;
    }


    const title = form.title.trim();

    const serviceType = form.serviceType;


    if (!title || !serviceType) {

        toast.error("Title and service type are required.");

        return;

    }


    try {

        const project =
            await featuredStore.createFeaturedProject({

                title,

                serviceType,

                description:
                    form.description.trim() || null,

                link:
                    form.link.trim() || null

            });


        toast.success("Project created successfully.");

        emit("created", project);

    } catch (error: unknown) {

        toast.error(
            error instanceof Error
                ? error.message
                : "Unable to create project."
        );

    }

}

</script>


<template>

    <div
        class="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
    >

        <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-project-heading"
            class="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#020320] text-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-white/10 flex flex-col gap-6"
            @submit.prevent="handleSubmit"
        >

            <header class="text-center">

                <h2
                    id="create-project-heading"
                    class="text-xl font-semibold text-[#0584d8]"
                >

                    Create Featured Project

                </h2>

                <p class="text-sm text-white/60 mt-2">

                    Your project will initially be saved as a draft.

                </p>

            </header>


            <fieldset
                :disabled="featuredStore.isUpdating"
                class="flex flex-col gap-5 disabled:opacity-60"
            >

                <!-- Title -->

                <div class="flex flex-col gap-2">

                    <label for="title" class="text-sm text-gray-300">

                        Title *

                    </label>

                    <input
                        id="title"
                        v-model="form.title"
                        type="text"
                        placeholder="Project title"
                        class="form-input"
                        required
                    />

                </div>


                <!-- Service type -->

                <div class="flex flex-col gap-2">

                    <label for="service-type" class="text-sm text-gray-300">

                        Service type *

                    </label>

                    <select
                        id="service-type"
                        v-model="form.serviceType"
                        class="form-input"
                        required
                    >

                        <option value="" disabled>

                            Select service type

                        </option>

                        <option
                            v-for="(label, value) in SERVICE_TYPE_LABELS"
                            :key="value"
                            :value="value"
                        >

                            {{ label }}

                        </option>

                    </select>

                </div>


                <!-- Description -->

                <div class="flex flex-col gap-2">

                    <label for="description" class="text-sm text-gray-300">

                        Description

                    </label>

                    <textarea
                        id="description"
                        v-model="form.description"
                        rows="4"
                        placeholder="Briefly describe the project"
                        class="form-input resize-y"
                    />

                </div>


                <!-- Link -->

                <div class="flex flex-col gap-2">

                    <label for="link" class="text-sm text-gray-300">

                        Project link

                    </label>

                    <input
                        id="link"
                        v-model="form.link"
                        type="url"
                        placeholder="https://example.com"
                        class="form-input"
                    />

                </div>

            </fieldset>


            <!-- Actions -->

            <div class="flex justify-between gap-4 pt-2">

                <button
                    type="button"
                    :disabled="featuredStore.isUpdating"
                    class="px-4 py-2 rounded-lg bg-white/10 text-gray-300 hover:bg-white/20 transition disabled:opacity-50 cursor-pointer"
                    @click="emit('close')"
                >

                    Cancel

                </button>


                <button
                    type="submit"
                    :disabled="featuredStore.isUpdating"
                    class="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0584d8] text-white hover:bg-[#0584d8]/80 transition disabled:opacity-50 cursor-pointer"
                >

                    <Loader2
                        v-if="featuredStore.isUpdating"
                        class="size-4 animate-spin"
                    />

                    {{
                        featuredStore.isUpdating
                            ? "Creating..."
                            : "Create draft"
                    }}

                </button>

            </div>

        </form>

    </div>

</template>


<style scoped>

.form-input {

    width: 100%;
    padding: 12px;

    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;

    color: white;

    transition: border-color 0.2s ease;

}

.form-input:focus {

    outline: none;
    border-color: #0584d8;

}

.form-input option {

    background: #020320;
    color: white;

}

</style>