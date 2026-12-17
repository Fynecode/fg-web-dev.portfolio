<script setup lang="ts">

import { ref, watch } from "vue";

import {
    Upload,
    File,
    X
} from "lucide-vue-next";

import BaseButton from "@/components/ui/BaseButton.vue";


interface Props {

    label: string;
    accept: string;
    hint?: string;
    disabled?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    disabled: false

});


const model = defineModel<File | null>({
    required: true
});


const inputRef = ref<HTMLInputElement | null>(null);


function openPicker(): void {

    if (!props.disabled) {

        inputRef.value?.click();

    }

}


function handleSelection(event: Event): void {

    const input = event.target as HTMLInputElement;

    const file = input.files?.[0];


    if (file) {

        model.value = file;

    }


    // Allow selecting the same file again.

    input.value = "";

}


function clearSelection(): void {

    model.value = null;

}


function formatSize(bytes: number): string {

    if (bytes < 1024 * 1024) {

        return `${(bytes / 1024).toFixed(1)} KB`;

    }


    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

}


watch(model, (file) => {

    if (!file && inputRef.value) {

        inputRef.value.value = "";

    }

});

</script>


<template>

    <div class="flex min-w-0 flex-col gap-2">

        <p class="text-sm font-medium text-ink">

            {{ label }}

        </p>


        <input
            ref="inputRef"
            type="file"
            :accept="accept"
            :disabled="disabled"
            class="hidden"
            @change="handleSelection"
        />


        <!-- Selected file -->

        <div
            v-if="model"
            class="
                flex min-w-0 items-center gap-3
                rounded-control border border-line
                bg-panel p-3
            "
        >

            <File
                :size="20"
                class="shrink-0 text-brand-purple"
            />


            <div class="min-w-0 flex-1">

                <p
                    :title="model.name"
                    class="
                        truncate text-sm
                        font-medium text-ink
                    "
                >

                    {{ model.name }}

                </p>


                <p class="mt-1 text-xs text-muted">

                    {{ formatSize(model.size) }}

                </p>

            </div>


            <BaseButton
                variant="ghost"
                size="sm"
                :disabled="disabled"
                :aria-label="`Clear ${label}`"
                @click="clearSelection"
            >

                <X :size="16" />

            </BaseButton>

        </div>


        <BaseButton
            variant="secondary"
            block
            :disabled="disabled"
            @click="openPicker"
        >

            <template #icon>

                <Upload :size="16" />

            </template>

            {{ model ? "Choose another file" : label }}

        </BaseButton>


        <p
            v-if="hint"
            class="text-xs leading-5 text-muted"
        >

            {{ hint }}

        </p>

    </div>

</template>