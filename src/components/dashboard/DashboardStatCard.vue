<script setup lang="ts">

import { computed } from "vue";

import BaseCard from "@/components/ui/BaseCard.vue";


interface Props {

    label: string;

    value: number;

    variant?: "brand" | "success" | "neutral";

    loading?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    variant: "brand",

    loading: false

});


const iconClasses = computed(() => {

    switch (props.variant) {

        case "success":
            return "bg-success-soft text-success";

        case "neutral":
            return "bg-panel text-muted";

        default:
            return "bg-brand-soft text-brand-purple";

    }

});

</script>


<template>

    <BaseCard>

        <div class="flex items-start justify-between gap-4">

            <div class="min-w-0">

                <p class="text-sm font-medium text-muted">

                    {{ label }}

                </p>


                <div
                    v-if="loading"
                    class="
                        mt-3 h-9 w-16 animate-pulse
                        rounded-control bg-panel
                    "
                    aria-label="Loading statistic"
                />


                <p
                    v-else
                    class="
                        mt-3 text-3xl font-bold
                        tracking-tight text-ink tabular-nums
                    "
                >

                    {{ value }}

                </p>

            </div>


            <div
                :class="iconClasses"
                class="
                    flex size-11 shrink-0 items-center
                    justify-center rounded-control
                "
                aria-hidden="true"
            >

                <slot name="icon" />

            </div>

        </div>

    </BaseCard>

</template>