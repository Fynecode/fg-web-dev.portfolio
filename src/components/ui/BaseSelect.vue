<script setup lang="ts">

import { computed, useId } from "vue";

import { ChevronDown } from "lucide-vue-next";


defineOptions({
    inheritAttrs: false
});


interface SelectOption {

    value: string;

    label: string;

    disabled?: boolean;

}


interface Props {

    id?: string;

    label?: string;

    options: readonly SelectOption[];

    disabled?: boolean;

    required?: boolean;

    error?: string;

}


const props = withDefaults(defineProps<Props>(), {

    disabled: false,

    required: false

});


const model = defineModel<string>({
    required: true
});


const generatedId = useId();


const selectId = computed(
    () => props.id ?? generatedId
);


const descriptionAttributes = computed(() => {

    if (props.error) {

        return {
            "aria-describedby": `${selectId.value}-error`
        };

    }

    return {};

});

</script>


<template>

    <div class="flex min-w-0 flex-col gap-1.5">

        <label
            v-if="label"
            :for="selectId"
            class="text-sm font-medium text-ink"
        >

            {{ label }}

            <span
                v-if="required"
                class="text-danger"
            >*</span>

        </label>


        <div class="relative">

            <select
                v-bind="{ ...$attrs, ...descriptionAttributes }"
                :id="selectId"
                v-model="model"
                :disabled="disabled"
                :required="required"
                :aria-invalid="!!error"
                :class="
                    error
                        ? 'border-danger focus:ring-danger/10'
                        : 'border-line focus:border-brand-purple focus:ring-brand-purple/10'
                "
                class="
                    min-h-11 w-full appearance-none
                    rounded-control border bg-surface
                    py-2.5 pl-3.5 pr-10
                    text-sm text-ink
                    transition-colors
                    focus:outline-none focus:ring-4
                    disabled:bg-panel disabled:opacity-60
                "
            >

                <option
                    v-for="option in options"
                    :key="option.value"
                    :value="option.value"
                    :disabled="option.disabled ?? false"
                >

                    {{ option.label }}

                </option>

            </select>


            <ChevronDown
                :size="16"
                aria-hidden="true"
                class="
                    pointer-events-none absolute
                    right-3 top-1/2 -translate-y-1/2
                    text-muted
                "
            />

        </div>


        <p
            v-if="error"
            :id="`${selectId}-error`"
            role="alert"
            class="text-xs text-danger"
        >

            {{ error }}

        </p>

    </div>

</template>