<script setup lang="ts">

import { computed } from "vue";
import { Loader2 } from "lucide-vue-next";


type ButtonVariant =
    | "primary"
    | "secondary"
    | "soft"
    | "ghost"
    | "danger";


type ButtonSize = "sm" | "md" | "lg";


interface Props {

    variant?: ButtonVariant;

    size?: ButtonSize;

    type?: "button" | "submit" | "reset";

    disabled?: boolean;

    loading?: boolean;

    loadingText?: string;

    block?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    variant: "primary",

    size: "md",

    type: "button",

    disabled: false,

    loading: false,

    block: false

});


const variantClasses: Record<ButtonVariant, string> = {

    primary:
        "bg-brand-gradient text-white shadow-card hover:brightness-95",

    secondary:
        "border border-line bg-surface text-ink hover:bg-panel",

    soft:
        "bg-brand-soft text-brand-purple hover:bg-brand-purple/15",

    ghost:
        "text-muted hover:bg-panel hover:text-ink",

    danger:
        "bg-danger-soft text-danger hover:bg-danger/15"

};


const sizeClasses: Record<ButtonSize, string> = {

    sm: "min-h-9 px-3 text-xs",

    md: "min-h-10 px-4 text-sm",

    lg: "min-h-12 px-6 text-sm"

};


const buttonClasses = computed(() => [

    variantClasses[props.variant],

    sizeClasses[props.size],

    props.block ? "w-full" : ""

]);

</script>


<template>

    <button
        :type="type"
        :disabled="disabled || loading"
        :aria-busy="loading"
        :class="buttonClasses"
        class="
            inline-flex items-center justify-center gap-2
            rounded-control font-semibold
            transition-all duration-200
            disabled:cursor-not-allowed
            disabled:opacity-50
        "
    >

        <Loader2
            v-if="loading"
            :size="17"
            class="animate-spin shrink-0"
            aria-hidden="true"
        />

        <slot
            v-else
            name="icon"
        />

        <template v-if="loading && loadingText">

            {{ loadingText }}

        </template>

        <slot v-else />

        <slot
            v-if="!loading"
            name="trailing-icon"
        />

    </button>

</template>