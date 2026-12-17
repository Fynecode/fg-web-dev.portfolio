<script setup lang="ts">

import { computed } from "vue";


interface Props {

    padding?: "none" | "sm" | "md" | "lg";

    elevated?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    padding: "md",

    elevated: false

});


const paddingClasses = {

    none: "",

    sm: "p-4",

    md: "p-5 sm:p-6",

    lg: "p-6 sm:p-8"

};


const cardClasses = computed(() => [

    paddingClasses[props.padding],

    props.elevated
        ? "shadow-elevated"
        : "shadow-card"

]);

</script>


<template>

    <div
        :class="cardClasses"
        class="
            min-w-0 rounded-card
            border border-line bg-surface
            text-ink
        "
    >

        <div
            v-if="$slots.header"
            class="mb-5"
        >

            <slot name="header" />

        </div>


        <slot />


        <div
            v-if="$slots.footer"
            class="mt-5 border-t border-line pt-5"
        >

            <slot name="footer" />

        </div>

    </div>

</template>