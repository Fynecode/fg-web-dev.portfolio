<script setup lang="ts">

import {
    computed,
    reactive,
    ref,
    useId
} from "vue";

import {
    Plus,
    Link2,
    Info,
    AlertCircle
} from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseModal from "@/components/ui/BaseModal.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseSelect from "@/components/ui/BaseSelect.vue";
import BaseTextarea from "@/components/ui/BaseTextarea.vue";
import BaseButton from "@/components/ui/BaseButton.vue";


// Store

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


// Constants and types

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


// Modal state

const open = computed<boolean>({

    get: () => true,

    set: (value) => {

        if (!value && !featuredStore.isUpdating) {

            emit("close");

        }

    }

});


const formId = useId();


// Form state

const form = reactive<{

    title: string;

    description: string;

    link: string;

    serviceType: string;

}>({

    title: "",

    description: "",

    link: "",

    serviceType: ""

});


const errors = reactive({

    title: "",

    serviceType: "",

    link: ""

});


const errorMessage = ref("");


// Service type options

const serviceTypeOptions = [

    {
        value: "",
        label: "Select service type",
        disabled: true
    },

    ...Object.entries(SERVICE_TYPE_LABELS).map(
        ([value, label]) => ({
            value,
            label
        })
    )

];


// Validation

function isServiceType(
    value: string
): value is FeaturedProjectServiceType {

    return Object.prototype.hasOwnProperty.call(
        SERVICE_TYPE_LABELS,
        value
    );

}


function isValidLink(value: string): boolean {

    if (!value) return true;


    try {

        const url = new URL(value);

        return (
            url.protocol === "http:" ||
            url.protocol === "https:"
        );

    } catch {

        return false;

    }

}


function validateForm(): boolean {

    errors.title = form.title.trim()
        ? ""
        : "A project title is required.";


    errors.serviceType = isServiceType(form.serviceType)
        ? ""
        : "Select a valid service type.";


    errors.link = isValidLink(form.link.trim())
        ? ""
        : "Enter a valid HTTP or HTTPS URL.";


    return !(
        errors.title ||
        errors.serviceType ||
        errors.link
    );

}


// Create project

async function handleSubmit(): Promise<void> {

    if (featuredStore.isUpdating) {

        return;

    }


    errorMessage.value = "";


    if (!validateForm()) {

        return;

    }


    const serviceType = form.serviceType;


    if (!isServiceType(serviceType)) {

        return;

    }


    try {

        const project =
            await featuredStore.createFeaturedProject({

                title: form.title.trim(),

                serviceType,

                description:
                    form.description.trim() || null,

                link:
                    form.link.trim() || null

            });


        toast.success("Project created successfully.");


        emit("created", project);

    } catch (error: unknown) {

        errorMessage.value =
            error instanceof Error
                ? error.message
                : "Unable to create project.";

    }

}

</script>


<template>

    <BaseModal
        v-model="open"
        title="Create featured project"
        description="Add a new project to your portfolio."
        size="lg"
        :dismissible="!featuredStore.isUpdating"
    >

        <form
            :id="formId"
            class="flex flex-col gap-5"
            novalidate
            @submit.prevent="handleSubmit"
        >

            <!-- Project title -->

            <BaseInput
                v-model="form.title"
                label="Project title"
                placeholder="e.g. Business Registration System"
                :error="errors.title"
                :disabled="featuredStore.isUpdating"
                required
                @update:model-value="errors.title = ''"
            />


            <!-- Service type -->

            <BaseSelect
                v-model="form.serviceType"
                label="Service type"
                :options="serviceTypeOptions"
                :error="errors.serviceType"
                :disabled="featuredStore.isUpdating"
                required
                @update:model-value="errors.serviceType = ''"
            />


            <!-- Description -->

            <BaseTextarea
                v-model="form.description"
                label="Description"
                placeholder="Briefly describe the project and its purpose."
                :rows="4"
                :disabled="featuredStore.isUpdating"
            />


            <!-- Project link -->

            <BaseInput
                v-model="form.link"
                label="Project link"
                type="url"
                placeholder="https://example.com"
                hint="Optional. A link to the live project."
                :error="errors.link"
                :disabled="featuredStore.isUpdating"
                @update:model-value="errors.link = ''"
            >

                <template #icon>

                    <Link2 :size="17" />

                </template>

            </BaseInput>


            <!-- Draft information -->

            <div
                class="
                    flex items-start gap-3
                    rounded-control bg-brand-soft p-4
                "
            >

                <Info
                    :size="19"
                    class="mt-0.5 shrink-0 text-brand-purple"
                    aria-hidden="true"
                />


                <div>

                    <p class="text-sm font-semibold text-ink">

                        Saved as a draft

                    </p>


                    <p class="mt-1 text-sm leading-6 text-muted">

                        You can add media and publish your project
                        after creating it.

                    </p>

                </div>

            </div>


            <!-- Submission error -->

            <div
                v-if="errorMessage"
                role="alert"
                class="
                    flex items-start gap-3
                    rounded-control border border-danger/15
                    bg-danger-soft p-4 text-danger
                "
            >

                <AlertCircle
                    :size="18"
                    class="mt-0.5 shrink-0"
                    aria-hidden="true"
                />


                <p class="text-sm leading-5">

                    {{ errorMessage }}

                </p>

            </div>

        </form>


        <!-- Modal footer -->

        <template #footer>

            <BaseButton
                variant="secondary"
                :disabled="featuredStore.isUpdating"
                @click="open = false"
            >

                Cancel

            </BaseButton>


            <BaseButton
                type="submit"
                :form="formId"
                :loading="featuredStore.isUpdating"
                loading-text="Creating draft..."
            >

                <template #icon>

                    <Plus :size="17" />

                </template>

                Create draft

            </BaseButton>

        </template>

    </BaseModal>

</template>