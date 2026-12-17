<script setup lang="ts">

import { CheckCircle2, FileText } from "lucide-vue-next";


defineProps<{

    status: "published" | "draft";

}>();

</script>


<template>

    <span
        :class="
            status === 'published'
                ? 'bg-success-soft text-success'
                : 'bg-panel text-muted'
        "
        class="
            inline-flex w-fit items-center gap-1.5
            rounded-full px-3 py-1.5
            text-xs font-semibold
        "
    >

        <CheckCircle2
            v-if="status === 'published'"
            :size="13"
            aria-hidden="true"
        />

        <FileText
            v-else
            :size="13"
            aria-hidden="true"
        />

        {{ status === "published" ? "Published" : "Draft" }}

    </span>

</template>