<script setup lang="ts">

import { Loader2 } from "lucide-vue-next";


withDefaults(defineProps<{

    message?: string;

}>(), {

    message: "Loading..."

});

</script>


<template>

    <div
        role="status"
        aria-live="polite"
        class="
            flex min-h-48 w-full flex-col
            items-center justify-center
            gap-3 px-5 py-10
        "
    >

        <Loader2
            :size="30"
            class="animate-spin text-brand-purple"
            aria-hidden="true"
        />

        <p class="text-sm text-muted">

            {{ message }}

        </p>

    </div>

</template>