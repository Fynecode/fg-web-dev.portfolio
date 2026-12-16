
<script setup lang="ts">

import { ref, computed } from "vue";

import {
    Image as ImageIcon,
    Video,
    Loader2,
    Trash2
} from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

import { MAX_MEDIA_FILE_SIZE } from
    "@/features/featured/featured.constants";

import type {
    FeaturedProject,
    UpdateFeaturedProjectMediaInput
} from "@/features/featured/featured.types";


const props = defineProps<{

    project: FeaturedProject;

}>();


const featuredStore = useFeaturedProjectsStore();

const toast = useToast();


type MediaField =
    | "image"
    | "video"
    | "thumbnail";


const imageFile = ref<File | null>(null);

const videoFile = ref<File | null>(null);

const thumbnailFile = ref<File | null>(null);


const imageInput = ref<HTMLInputElement | null>(null);

const videoInput = ref<HTMLInputElement | null>(null);

const thumbnailInput = ref<HTMLInputElement | null>(null);


const canSaveVideo = computed(() => {

    if (videoFile.value) {

        return thumbnailFile.value !== null;

    }


    return (
        props.project.media.video !== null &&
        thumbnailFile.value !== null
    );

});


// File selection

function selectFile(
    event: Event,
    field: MediaField
): void {

    const input = event.target as HTMLInputElement;

    const file = input.files?.[0] ?? null;


    const selectedFile =
        field === "image"
            ? imageFile
            : field === "video"
                ? videoFile
                : thumbnailFile;


    selectedFile.value = null;


    if (!file) {
        return;
    }


    const expectedType =
        field === "video"
            ? "video/"
            : "image/";


    if (!file.type.startsWith(expectedType)) {

        toast.error("Invalid media file type.");

        input.value = "";

        return;

    }


    if (file.size > MAX_MEDIA_FILE_SIZE) {

        toast.error("File size must not exceed 15 MB.");

        input.value = "";

        return;

    }


    selectedFile.value = file;

}


// Reset selected files

function clearImageSelection(): void {

    imageFile.value = null;


    if (imageInput.value) {

        imageInput.value.value = "";

    }

}


function clearVideoSelection(): void {

    videoFile.value = null;

    thumbnailFile.value = null;


    if (videoInput.value) {

        videoInput.value.value = "";

    }


    if (thumbnailInput.value) {

        thumbnailInput.value.value = "";

    }

}


// Shared media operation

async function updateMedia(
    input: UpdateFeaturedProjectMediaInput,
    successMessage: string
): Promise<boolean> {

    if (featuredStore.isUpdating) {
        return false;
    }


    try {

        await featuredStore.updateFeaturedProjectMedia(

            props.project.id,

            input

        );


        toast.success(successMessage);

        return true;

    } catch (error: unknown) {

        toast.error(
            error instanceof Error
                ? error.message
                : "Unable to update project media."
        );

        return false;

    }

}


// Save image

async function saveImage(): Promise<void> {

    if (!imageFile.value) {
        return;
    }


    const success = await updateMedia(

        {
            image: imageFile.value
        },

        "Project image updated."

    );


    if (success) {

        clearImageSelection();

    }

}


// Save video or thumbnail

async function saveVideo(): Promise<void> {

    if (!canSaveVideo.value) {
        return;
    }


    const input: UpdateFeaturedProjectMediaInput = {};


    if (videoFile.value) {

        input.video = videoFile.value;

    }


    if (thumbnailFile.value) {

        input.thumbnail = thumbnailFile.value;

    }


    const success = await updateMedia(

        input,

        "Project video media updated."

    );


    if (success) {

        clearVideoSelection();

    }

}


// Remove image

async function removeImage(): Promise<void> {

    if (!window.confirm("Remove this project image?")) {
        return;
    }


    const success = await updateMedia(

        {
            image: null
        },

        "Project image removed."

    );


    if (success) {

        clearImageSelection();

    }

}


// Remove video

async function removeVideo(): Promise<void> {

    if (!window.confirm(
        "Remove this video and its thumbnail?"
    )) {
        return;
    }


    const success = await updateMedia(

        {
            video: null
        },

        "Project video removed."

    );


    if (success) {

        clearVideoSelection();

    }

}

</script>


<template>

    <section class="rounded-xl border border-white/10 bg-white/5 p-6 space-y-8">

        <header class="flex items-center justify-between">

            <div>

                <h2 class="text-xl font-semibold">

                    Project media

                </h2>

                <p class="text-sm text-white/50 mt-1">

                    Maximum file size: 15 MB per file.

                </p>

            </div>


            <Loader2
                v-if="featuredStore.isUpdating"
                class="size-5 animate-spin"
            />

        </header>


        <fieldset
            :disabled="featuredStore.isUpdating"
            class="grid grid-cols-1 lg:grid-cols-2 gap-8 disabled:opacity-60"
        >

            <!-- Image management -->

            <div class="space-y-4">

                <h3 class="font-semibold">

                    Project image

                </h3>


                <div class="aspect-video rounded-lg overflow-hidden border border-white/10 bg-black/20">

                    <img
                        v-if="project.media.image"
                        :src="project.media.image.url"
                        :alt="project.title"
                        class="w-full h-full object-contain"
                    />

                    <div
                        v-else
                        class="w-full h-full flex flex-col items-center justify-center gap-2 text-white/40"
                    >

                        <ImageIcon class="size-10" />

                        <p>No image uploaded</p>

                    </div>

                </div>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">

                        Select image

                    </span>

                    <input
                        ref="imageInput"
                        type="file"
                        accept="image/*"
                        class="file-input"
                        @change="selectFile($event, 'image')"
                    />

                </label>


                <div class="flex flex-wrap gap-3">

                    <button
                        type="button"
                        :disabled="!imageFile"
                        class="media-btn primary-btn"
                        @click="saveImage"
                    >

                        {{
                            project.media.image
                                ? "Replace image"
                                : "Upload image"
                        }}

                    </button>


                    <button
                        v-if="imageFile"
                        type="button"
                        class="media-btn"
                        @click="clearImageSelection"
                    >

                        Cancel

                    </button>


                    <button
                        v-if="project.media.image"
                        type="button"
                        class="media-btn danger-btn"
                        @click="removeImage"
                    >

                        <Trash2 class="size-4" />

                        Remove

                    </button>

                </div>

            </div>


            <!-- Video management -->

            <div class="space-y-4">

                <h3 class="font-semibold">

                    Project video

                </h3>


                <div class="aspect-video rounded-lg overflow-hidden border border-white/10 bg-black/20">

                    <video
                        v-if="project.media.video"
                        :key="project.media.video.url"
                        :src="project.media.video.url"
                        :poster="project.media.video.thumbnail.url"
                        controls
                        preload="metadata"
                        class="w-full h-full object-contain"
                    />

                    <div
                        v-else
                        class="w-full h-full flex flex-col items-center justify-center gap-2 text-white/40"
                    >

                        <Video class="size-10" />

                        <p>No video uploaded</p>

                    </div>

                </div>


                <div
                    v-if="project.media.video"
                    class="space-y-2"
                >

                    <p class="text-sm text-white/60">

                        Current thumbnail

                    </p>

                    <img
                        :src="project.media.video.thumbnail.url"
                        alt="Video thumbnail"
                        class="w-40 aspect-video object-contain rounded border border-white/10"
                    />

                </div>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">

                        Select video

                    </span>

                    <input
                        ref="videoInput"
                        type="file"
                        accept="video/*"
                        class="file-input"
                        @change="selectFile($event, 'video')"
                    />

                </label>


                <label class="flex flex-col gap-2">

                    <span class="text-sm text-white/60">

                        Select thumbnail

                    </span>

                    <input
                        ref="thumbnailInput"
                        type="file"
                        accept="image/*"
                        class="file-input"
                        @change="selectFile($event, 'thumbnail')"
                    />

                </label>


                <p
                    v-if="videoFile && !thumbnailFile"
                    class="text-sm text-amber-400"
                >

                    A thumbnail is required for the selected video.

                </p>


                <div class="flex flex-wrap gap-3">

                    <button
                        type="button"
                        :disabled="!canSaveVideo"
                        class="media-btn primary-btn"
                        @click="saveVideo"
                    >

                        {{
                            videoFile
                                ? "Save video"
                                : "Update thumbnail"
                        }}

                    </button>


                    <button
                        v-if="videoFile || thumbnailFile"
                        type="button"
                        class="media-btn"
                        @click="clearVideoSelection"
                    >

                        Cancel

                    </button>


                    <button
                        v-if="project.media.video"
                        type="button"
                        class="media-btn danger-btn"
                        @click="removeVideo"
                    >

                        <Trash2 class="size-4" />

                        Remove video

                    </button>

                </div>

            </div>

        </fieldset>

    </section>

</template>


<style scoped>

.file-input {

    width: 100%;

    font-size: 14px;

    color: rgba(255, 255, 255, 0.7);

}

.file-input::file-selector-button {

    background: rgba(255, 255, 255, 0.1);

    border: 0;

    border-radius: 5px;

    padding: 8px 12px;

    margin-right: 10px;

    color: white;

    cursor: pointer;

}

.media-btn {

    display: inline-flex;

    align-items: center;

    gap: 6px;

    padding: 8px 12px;

    border-radius: 6px;

    background: rgba(255, 255, 255, 0.1);

    cursor: pointer;

}

.primary-btn {

    background: #0584d8;

}

.danger-btn {

    color: #f87171;

}

.media-btn:disabled {

    opacity: 0.5;

    cursor: not-allowed;

}

</style>
