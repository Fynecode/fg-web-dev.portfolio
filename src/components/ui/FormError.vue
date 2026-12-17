<script setup lang="ts">

import { AlertCircle } from "lucide-vue-next";


defineProps<{

    message: string;

}>();

</script>


<template>

    <div
        v-if="message"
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

            {{ message }}

        </p>

    </div>

</template>