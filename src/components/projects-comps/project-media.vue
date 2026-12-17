<script setup lang="ts">

import { ref, computed } from "vue";

import {
    Image as ImageIcon,
    Video,
    Trash2,
    Save,
    Info
} from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseCard from "@/components/ui/BaseCard.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import MediaFileInput from "@/components/ui/MediaFileInput.vue";
import ConfirmationDialog from
    "@/components/ui/ConfirmationDialog.vue";


// Composables

import { useFilePreview } from
    "@/composables/use-file-preview";


// Store

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";


// Constants and types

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


type MediaOperation =
    | "save-image"
    | "save-video"
    | "remove-image"
    | "remove-video";


// Supported media formats

const IMAGE_TYPES = [

    "image/jpeg",
    "image/png",
    "image/webp"

];


const VIDEO_TYPES = [

    "video/mp4",
    "video/webm",
    "video/quicktime"

];


const imageAccept = IMAGE_TYPES.join(",");

const videoAccept = VIDEO_TYPES.join(",");


// File selections

const imageFile = ref<File | null>(null);

const videoFile = ref<File | null>(null);

const thumbnailFile = ref<File | null>(null);


// Local previews

const imagePreview = useFilePreview(imageFile);

const videoPreview = useFilePreview(videoFile);

const thumbnailPreview = useFilePreview(thumbnailFile);


// Operation state

const activeOperation = ref<MediaOperation | null>(null);

const confirmationOpen = ref(false);

const removalTarget = ref<"image" | "video">("image");


// Validation

function selectFile(
    file: File | null,
    field: MediaField
): void {

    if (featuredStore.isUpdating) return;


    const selectedFile =
        field === "image"
            ? imageFile
            : field === "video"
                ? videoFile
                : thumbnailFile;


    if (!file) {

        selectedFile.value = null;


        if (
            field === "video" &&
            !props.project.media.video
        ) {

            thumbnailFile.value = null;

        }


        return;

    }


    const allowedTypes =
        field === "video"
            ? VIDEO_TYPES
            : IMAGE_TYPES;


    if (!allowedTypes.includes(file.type)) {

        toast.error("Unsupported media file format.");

        return;

    }


    if (file.size > MAX_MEDIA_FILE_SIZE) {

        toast.error("File size must not exceed 15 MB.");

        return;

    }


    if (file.size === 0) {

        toast.error("The selected file is empty.");

        return;

    }


    selectedFile.value = file;

}


// Writable file models

const imageSelection = computed<File | null>({

    get: () => imageFile.value,

    set: (file) => selectFile(file, "image")

});


const videoSelection = computed<File | null>({

    get: () => videoFile.value,

    set: (file) => selectFile(file, "video")

});


const thumbnailSelection = computed<File | null>({

    get: () => thumbnailFile.value,

    set: (file) => selectFile(file, "thumbnail")

});


// Derived state

const canSaveVideo = computed(() => {

    if (videoFile.value) {

        return thumbnailFile.value !== null;

    }


    return (
        props.project.media.video !== null &&
        thumbnailFile.value !== null
    );

});


const hasVideoSelection = computed(() =>

    !!(videoFile.value || thumbnailFile.value)

);


const requiresThumbnail = computed(() =>

    !!videoFile.value && !thumbnailFile.value

);


const confirmationLoading = computed(() =>

    activeOperation.value === "remove-image" ||
    activeOperation.value === "remove-video"

);


const confirmationDescription = computed(() =>

    removalTarget.value === "image"

        ? "Remove the saved project image? This action cannot be undone."

        : "Remove the saved video and its thumbnail? This action cannot be undone."

);


// Clear selections

function clearImageSelection(): void {

    imageFile.value = null;

}


function clearVideoSelection(): void {

    videoFile.value = null;

    thumbnailFile.value = null;

}


// Shared media operation

async function updateMedia(

    input: UpdateFeaturedProjectMediaInput,

    operation: MediaOperation,

    successMessage: string

): Promise<boolean> {

    if (
        featuredStore.isUpdating ||
        activeOperation.value
    ) {

        return false;

    }


    activeOperation.value = operation;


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

    } finally {

        activeOperation.value = null;

    }

}


// Save image

async function saveImage(): Promise<void> {

    if (!imageFile.value) return;


    const success = await updateMedia(

        {
            image: imageFile.value
        },

        "save-image",

        "Project image updated."

    );


    if (success) {

        clearImageSelection();

    }

}


// Save video or thumbnail

async function saveVideo(): Promise<void> {

    if (!canSaveVideo.value) return;


    const input: UpdateFeaturedProjectMediaInput = {};


    if (videoFile.value) {

        input.video = videoFile.value;

    }


    if (thumbnailFile.value) {

        input.thumbnail = thumbnailFile.value;

    }


    const success = await updateMedia(

        input,

        "save-video",

        "Project video media updated."

    );


    if (success) {

        clearVideoSelection();

    }

}


// Request media removal

function requestRemoval(
    target: "image" | "video"
): void {

    if (featuredStore.isUpdating) return;


    removalTarget.value = target;

    confirmationOpen.value = true;

}


// Confirm media removal

async function confirmRemoval(): Promise<void> {

    const target = removalTarget.value;


    const success = target === "image"

        ? await updateMedia(

            { image: null },

            "remove-image",

            "Project image removed."

        )

        : await updateMedia(

            { video: null },

            "remove-video",

            "Project video removed."

        );


    if (!success) return;


    if (target === "image") {

        clearImageSelection();

    } else {

        clearVideoSelection();

    }


    confirmationOpen.value = false;

}

</script>


<template>

    <BaseCard>

        <!-- Heading -->

        <header>

            <h2 class="text-lg font-semibold text-ink">

                Project media

            </h2>


            <p class="mt-1 text-sm leading-6 text-muted">

                Manage the image, video and thumbnail
                displayed on your website.

            </p>

        </header>


        <!-- Image section -->

        <section
            class="mt-6 flex flex-col gap-4"
            aria-label="Project image"
        >

            <h3 class="font-semibold text-ink">

                Project image

            </h3>


            <!-- Saved image -->

            <div v-if="project.media.image">

                <img
                    :src="project.media.image.url"
                    alt="Current project image"
                    class="
                        aspect-video w-full
                        rounded-control border border-line
                        bg-panel object-contain
                    "
                />


                <p class="mt-2 text-xs text-muted">

                    Current saved image

                </p>

            </div>


            <div
                v-else
                class="
                    flex aspect-video flex-col
                    items-center justify-center gap-3
                    rounded-control border border-dashed
                    border-line bg-panel/50 text-muted
                "
            >

                <ImageIcon
                    :size="30"
                    aria-hidden="true"
                />

                <p class="text-sm">

                    No image uploaded

                </p>

            </div>


            <!-- Image selection -->

            <MediaFileInput
                v-model="imageSelection"
                :label="
                    project.media.image
                        ? 'Choose replacement image'
                        : 'Choose image'
                "
                :accept="imageAccept"
                hint="JPEG, PNG or WebP. Maximum 15 MB."
                :disabled="featuredStore.isUpdating"
            />


            <!-- Pending image preview -->

            <div
                v-if="imagePreview"
                class="
                    rounded-control border
                    border-brand-purple/20
                    bg-brand-soft/40 p-3
                "
            >

                <p class="mb-3 text-xs font-medium text-warning">

                    Unsaved image preview

                </p>


                <img
                    :src="imagePreview"
                    alt="Selected image preview"
                    class="
                        aspect-video w-full
                        rounded-control bg-panel
                        object-contain
                    "
                />

            </div>


            <!-- Image actions -->

            <div class="flex flex-wrap justify-end gap-3">

                <BaseButton
                    v-if="project.media.image"
                    variant="danger"
                    :disabled="featuredStore.isUpdating"
                    class="mr-auto"
                    @click="requestRemoval('image')"
                >

                    <template #icon>

                        <Trash2 :size="16" />

                    </template>

                    Remove image

                </BaseButton>


                <template v-if="imageFile">

                    <BaseButton
                        variant="secondary"
                        :disabled="featuredStore.isUpdating"
                        @click="clearImageSelection"
                    >

                        Cancel

                    </BaseButton>


                    <BaseButton
                        :disabled="featuredStore.isUpdating"
                        :loading="activeOperation === 'save-image'"
                        loading-text="Uploading..."
                        @click="saveImage"
                    >

                        <template #icon>

                            <Save :size="16" />

                        </template>

                        Save image

                    </BaseButton>

                </template>

            </div>

        </section>


        <div class="my-6 border-t border-line" />


        <!-- Video section -->

        <section
            class="flex flex-col gap-4"
            aria-label="Project video"
        >

            <h3 class="font-semibold text-ink">

                Project video

            </h3>


            <!-- Saved video -->

            <div v-if="project.media.video">

                <video
                    :src="project.media.video.url"
                    :poster="project.media.video.thumbnail.url"
                    controls
                    playsinline
                    preload="metadata"
                    class="
                        aspect-video w-full
                        rounded-control bg-ink
                    "
                />


                <p class="mt-2 text-xs text-muted">

                    Current saved video

                </p>

            </div>


            <div
                v-else
                class="
                    flex aspect-video flex-col
                    items-center justify-center gap-3
                    rounded-control border border-dashed
                    border-line bg-panel/50 text-muted
                "
            >

                <Video
                    :size="30"
                    aria-hidden="true"
                />

                <p class="text-sm">

                    No video uploaded

                </p>

            </div>


            <!-- Video selection -->

            <MediaFileInput
                v-model="videoSelection"
                :label="
                    project.media.video
                        ? 'Choose replacement video'
                        : 'Choose video'
                "
                :accept="videoAccept"
                hint="MP4, WebM or MOV. Maximum 15 MB."
                :disabled="featuredStore.isUpdating"
            />


            <!-- Pending video preview -->

            <div
                v-if="videoPreview"
                class="
                    rounded-control border
                    border-brand-purple/20
                    bg-brand-soft/40 p-3
                "
            >

                <p class="mb-3 text-xs font-medium text-warning">

                    Unsaved video preview

                </p>


                <video
                    :src="videoPreview"
                    controls
                    playsinline
                    preload="metadata"
                    class="
                        aspect-video w-full
                        rounded-control bg-ink
                    "
                />

            </div>


            <!-- Thumbnail section -->

            <div
                v-if="project.media.video || videoFile"
                class="
                    flex flex-col gap-4
                    rounded-card border border-line p-4
                "
            >

                <div>

                    <h4 class="text-sm font-semibold text-ink">

                        Video thumbnail

                    </h4>


                    <p class="mt-1 text-xs leading-5 text-muted">

                        The preview image displayed before
                        the video plays.

                    </p>

                </div>


                <!-- Saved thumbnail -->

                <div v-if="project.media.video">

                    <img
                        :src="project.media.video.thumbnail.url"
                        alt="Current video thumbnail"
                        class="
                            aspect-video w-full
                            rounded-control bg-panel
                            object-contain
                        "
                    />


                    <p class="mt-2 text-xs text-muted">

                        Current saved thumbnail

                    </p>

                </div>


                <MediaFileInput
                    v-model="thumbnailSelection"
                    label="Choose thumbnail"
                    :accept="imageAccept"
                    hint="JPEG, PNG or WebP. Maximum 15 MB."
                    :disabled="featuredStore.isUpdating"
                />


                <!-- Pending thumbnail -->

                <div v-if="thumbnailPreview">

                    <img
                        :src="thumbnailPreview"
                        alt="Selected thumbnail preview"
                        class="
                            aspect-video w-full
                            rounded-control bg-panel
                            object-contain
                        "
                    />


                    <p class="mt-2 text-xs text-warning">

                        Unsaved thumbnail preview

                    </p>

                </div>

            </div>


            <!-- Thumbnail requirement -->

            <div
                v-if="requiresThumbnail"
                class="
                    flex items-start gap-3
                    rounded-control bg-warning-soft p-3
                    text-warning
                "
            >

                <Info
                    :size="18"
                    class="mt-0.5 shrink-0"
                />


                <p class="text-sm leading-5">

                    A new thumbnail is required when
                    uploading or replacing a video.

                </p>

            </div>


            <!-- Video actions -->

            <div class="flex flex-wrap justify-end gap-3">

                <BaseButton
                    v-if="project.media.video"
                    variant="danger"
                    :disabled="featuredStore.isUpdating"
                    class="mr-auto"
                    @click="requestRemoval('video')"
                >

                    <template #icon>

                        <Trash2 :size="16" />

                    </template>

                    Remove video

                </BaseButton>


                <template v-if="hasVideoSelection">

                    <BaseButton
                        variant="secondary"
                        :disabled="featuredStore.isUpdating"
                        @click="clearVideoSelection"
                    >

                        Cancel

                    </BaseButton>


                    <BaseButton
                        :disabled="
                            !canSaveVideo ||
                            featuredStore.isUpdating
                        "
                        :loading="activeOperation === 'save-video'"
                        loading-text="Uploading..."
                        @click="saveVideo"
                    >

                        <template #icon>

                            <Save :size="16" />

                        </template>

                        Save video media

                    </BaseButton>

                </template>

            </div>

        </section>


        <!-- Removal confirmation -->

        <ConfirmationDialog
            v-model="confirmationOpen"
            :title="`Remove ${removalTarget}?`"
            :description="confirmationDescription"
            :confirm-text="`Remove ${removalTarget}`"
            :loading="confirmationLoading"
            loading-text="Removing..."
            @confirm="confirmRemoval"
        />

    </BaseCard>

</template>