<script setup lang="ts">

import { FolderOpen } from "lucide-vue-next";


defineProps<{

    title: string;

    description?: string;

}>();

</script>


<template>

    <div
        class="
            flex min-h-64 w-full flex-col
            items-center justify-center
            gap-4 px-6 py-12 text-center
        "
    >

        <div
            class="
                flex size-14 items-center justify-center
                rounded-card bg-brand-soft
                text-brand-purple
            "
            aria-hidden="true"
        >

            <slot name="icon">

                <FolderOpen :size="26" />

            </slot>

        </div>


        <div class="max-w-sm">

            <h3 class="text-lg font-semibold text-ink">

                {{ title }}

            </h3>

            <p
                v-if="description"
                class="mt-1.5 text-sm leading-6 text-muted"
            >

                {{ description }}

            </p>

        </div>


        <div
            v-if="$slots.action"
            class="mt-1"
        >

            <slot name="action" />

        </div>

    </div>

</template>