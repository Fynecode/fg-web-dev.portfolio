<script setup lang="ts">

import {
    ref,
    computed,
    watch,
    onMounted,
    useId
} from "vue";

import { X } from "lucide-vue-next";


type ModalSize = "sm" | "md" | "lg" | "xl";


interface Props {

    title: string;

    description?: string;

    size?: ModalSize;

    dismissible?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    size: "md",

    dismissible: true

});


const open = defineModel<boolean>({

    required: true

});


const dialogRef = ref<HTMLDialogElement | null>(null);


const titleId = useId();

const descriptionId = useId();

const descriptionAttributes = computed(() => {

    if (props.description) {

        return {
            "aria-describedby": descriptionId
        };

    }

    return {};

});

const sizeClasses: Record<ModalSize, string> = {

    sm: "max-w-sm",

    md: "max-w-lg",

    lg: "max-w-2xl",

    xl: "max-w-4xl"

};


const modalSize = computed(() =>

    sizeClasses[props.size]

);


function synchronizeDialog(): void {

    const dialog = dialogRef.value;

    if (!dialog) return;


    if (open.value && !dialog.open) {

        dialog.showModal();

    } else if (!open.value && dialog.open) {

        dialog.close();

    }

}


function requestClose(): void {

    if (!props.dismissible) return;

    open.value = false;

}


function handleCancel(event: Event): void {

    event.preventDefault();

    requestClose();

}


function handleNativeClose(): void {

    if (!dialogRef.value?.open) {

        open.value = false;

    }

}


onMounted(synchronizeDialog);


watch(open, synchronizeDialog, {

    flush: "post"

});

</script>


<template>

    <Teleport to="body">

        <dialog
            ref="dialogRef"
            :aria-labelledby="titleId"
            v-bind="descriptionAttributes"
            :class="modalSize"
            class="
                fixed inset-0 m-auto
                w-[calc(100%-2rem)]
                max-h-[calc(100dvh-2rem)]
                overflow-hidden
                rounded-dialog border border-line
                bg-surface text-ink shadow-elevated
                backdrop:bg-ink/45
                backdrop:backdrop-blur-sm
            "
            @cancel="handleCancel"
            @close="handleNativeClose"
        >

            <div
                class="
                    flex max-h-[calc(100dvh-2rem)]
                    flex-col overflow-hidden
                "
            >

                <!-- Header -->

                <header
                    class="
                        flex shrink-0 items-start
                        justify-between gap-4
                        border-b border-line p-5 sm:p-6
                    "
                >

                    <div class="min-w-0">

                        <h2
                            :id="titleId"
                            class="text-xl font-semibold"
                        >

                            {{ title }}

                        </h2>

                        <p
                            v-if="description"
                            :id="descriptionId"
                            class="mt-1 text-sm text-muted"
                        >

                            {{ description }}

                        </p>

                    </div>


                    <button
                        v-if="dismissible"
                        type="button"
                        aria-label="Close dialog"
                        class="
                            shrink-0 rounded-control
                            p-2 text-muted
                            hover:bg-panel hover:text-ink
                        "
                        @click="requestClose"
                    >

                        <X :size="20" />

                    </button>

                </header>


                <!-- Content -->

                <div class="min-h-0 overflow-y-auto p-5 sm:p-6">

                    <slot />

                </div>


                <!-- Footer -->

                <footer
                    v-if="$slots.footer"
                    class="
                        flex shrink-0 flex-wrap
                        items-center justify-end gap-3
                        border-t border-line p-5 sm:p-6
                    "
                >

                    <slot name="footer" />

                </footer>

            </div>

        </dialog>

    </Teleport>

</template>


<style scoped>

dialog {

    color-scheme: light;

    font-family: var(--font-sans);

    font-size: 0.875rem;

}


dialog :focus-visible {

    outline: 2px solid var(--color-brand-purple);

    outline-offset: 3px;

}

dialog :deep(input:-webkit-autofill) {

    -webkit-box-shadow:
        0 0 0 1000px var(--color-surface) inset !important;

    -webkit-text-fill-color:
        var(--color-ink) !important;

    transition: none;

}

</style>