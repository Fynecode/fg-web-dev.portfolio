<script setup lang="ts">

import { ref, reactive, computed } from "vue";

import {
    Pencil,
    Save,
    ExternalLink,
    AlertCircle
} from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseCard from "@/components/ui/BaseCard.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseSelect from "@/components/ui/BaseSelect.vue";
import BaseTextarea from "@/components/ui/BaseTextarea.vue";


// Store

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


// Constants and types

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

const isSaving = ref(false);

const errorMessage = ref("");


// Form state

const form = reactive({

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


const serviceTypeOptions = Object.entries(
    SERVICE_TYPE_LABELS
).map(

    ([value, label]) => ({

        value,

        label

    })

);


// Validation helpers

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


    if (
        isServiceType(form.serviceType) &&
        form.serviceType !== props.project.serviceType
    ) {

        input.serviceType = form.serviceType;

    }


    return input;

});


const isDirty = computed(

    () => Object.keys(changes.value).length > 0

);


// Validation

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


function clearErrors(): void {

    errors.title = "";

    errors.serviceType = "";

    errors.link = "";

    errorMessage.value = "";

}


// Editing

function startEditing(): void {

    if (featuredStore.isUpdating) return;


    form.title = props.project.title;

    form.description = props.project.description ?? "";

    form.link = props.project.link ?? "";

    form.serviceType = props.project.serviceType;


    clearErrors();

    isEditing.value = true;

}


function cancelEditing(): void {

    if (isSaving.value) return;


    clearErrors();

    isEditing.value = false;

}


// Save changes

async function saveChanges(): Promise<void> {

    if (
        featuredStore.isUpdating ||
        isSaving.value ||
        !isDirty.value
    ) {

        return;

    }


    errorMessage.value = "";


    if (!validateForm()) {

        return;

    }


    isSaving.value = true;


    try {

        await featuredStore.updateFeaturedProject(

            props.project.id,

            changes.value

        );


        isEditing.value = false;

        toast.success("Project details updated.");

    } catch (error: unknown) {

        errorMessage.value =
            error instanceof Error
                ? error.message
                : "Unable to update project.";

    } finally {

        isSaving.value = false;

    }

}

</script>


<template>

    <BaseCard>

        <!-- Card heading -->

        <header
            class="
                flex flex-wrap items-start
                justify-between gap-4
            "
        >

            <div>

                <h2 class="text-lg font-semibold text-ink">

                    {{
                        isEditing
                            ? "Edit project information"
                            : "Project information"
                    }}

                </h2>


                <p class="mt-1 text-sm text-muted">

                    Basic details about this project.

                </p>

            </div>


            <BaseButton
                v-if="!isEditing"
                variant="soft"
                size="sm"
                :disabled="featuredStore.isUpdating"
                @click="startEditing"
            >

                <template #icon>

                    <Pencil :size="15" />

                </template>

                Edit

            </BaseButton>

        </header>


        <!-- Read-only information -->

        <dl
            v-if="!isEditing"
            class="mt-6 flex flex-col gap-5"
        >

            <div>

                <dt class="text-xs font-medium text-muted">

                    Project title

                </dt>


                <dd
                    class="
                        mt-1.5 break-words
                        text-sm font-medium text-ink
                    "
                >

                    {{ project.title }}

                </dd>

            </div>


            <div>

                <dt class="text-xs font-medium text-muted">

                    Service type

                </dt>


                <dd class="mt-1.5 text-sm text-ink">

                    {{ SERVICE_TYPE_LABELS[project.serviceType] }}

                </dd>

            </div>


            <div>

                <dt class="text-xs font-medium text-muted">

                    Description

                </dt>


                <dd
                    v-if="project.description"
                    class="
                        mt-1.5 whitespace-pre-wrap
                        break-words text-sm
                        leading-6 text-ink
                    "
                >

                    {{ project.description }}

                </dd>


                <dd
                    v-else
                    class="mt-1.5 text-sm italic text-muted"
                >

                    No description provided.

                </dd>

            </div>


            <div>

                <dt class="text-xs font-medium text-muted">

                    Project link

                </dt>


                <dd class="mt-1.5">

                    <a
                        v-if="
                            project.link &&
                            isValidLink(project.link)
                        "
                        :href="project.link"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="
                            inline-flex items-center gap-2
                            break-all text-sm font-medium
                            text-brand-purple hover:underline
                        "
                    >

                        View live project

                        <ExternalLink
                            :size="14"
                            class="shrink-0"
                        />

                    </a>


                    <span
                        v-else
                        class="text-sm italic text-muted"
                    >

                        No project link provided.

                    </span>

                </dd>

            </div>

        </dl>


        <!-- Editing form -->

        <form
            v-else
            class="mt-6 flex flex-col gap-5"
            novalidate
            @submit.prevent="saveChanges"
        >

            <BaseInput
                v-model="form.title"
                label="Project title"
                :error="errors.title"
                :disabled="featuredStore.isUpdating"
                required
                @update:model-value="errors.title = ''"
            />


            <BaseSelect
                v-model="form.serviceType"
                label="Service type"
                :options="serviceTypeOptions"
                :error="errors.serviceType"
                :disabled="featuredStore.isUpdating"
                required
                @update:model-value="errors.serviceType = ''"
            />


            <BaseTextarea
                v-model="form.description"
                label="Description"
                placeholder="Describe this project."
                :rows="5"
                :disabled="featuredStore.isUpdating"
            />


            <BaseInput
                v-model="form.link"
                label="Project link"
                type="url"
                placeholder="https://example.com"
                :error="errors.link"
                :disabled="featuredStore.isUpdating"
                @update:model-value="errors.link = ''"
            />


            <!-- Submission error -->

            <div
                v-if="errorMessage"
                role="alert"
                class="
                    flex items-start gap-3
                    rounded-control bg-danger-soft
                    p-4 text-danger
                "
            >

                <AlertCircle
                    :size="18"
                    class="mt-0.5 shrink-0"
                />


                <p class="text-sm leading-5">

                    {{ errorMessage }}

                </p>

            </div>


            <!-- Form actions -->

            <footer
                class="
                    flex flex-wrap items-center
                    justify-end gap-3
                    border-t border-line pt-5
                "
            >

                <p
                    v-if="isDirty"
                    class="mr-auto text-xs text-warning"
                >

                    Unsaved changes

                </p>


                <BaseButton
                    variant="secondary"
                    :disabled="isSaving"
                    @click="cancelEditing"
                >

                    Cancel

                </BaseButton>


                <BaseButton
                    type="submit"
                    :disabled="
                        !isDirty ||
                        featuredStore.isUpdating
                    "
                    :loading="isSaving"
                    loading-text="Saving..."
                >

                    <template #icon>

                        <Save :size="16" />

                    </template>

                    Save changes

                </BaseButton>

            </footer>

        </form>

    </BaseCard>

</template>