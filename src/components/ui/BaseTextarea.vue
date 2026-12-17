<script setup lang="ts">

import { computed, useId } from "vue";


defineOptions({
    inheritAttrs: false
});


interface Props {

    id?: string;

    label?: string;

    placeholder?: string;

    hint?: string;

    error?: string;

    rows?: number;

    disabled?: boolean;

    required?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    placeholder: "",

    rows: 4,

    disabled: false,

    required: false

});


const model = defineModel<string>({
    required: true
});


const generatedId = useId();


const textareaId = computed(
    () => props.id ?? generatedId
);


const descriptionAttributes = computed(() => {

    if (props.error) {

        return {
            "aria-describedby": `${textareaId.value}-error`
        };

    }

    if (props.hint) {

        return {
            "aria-describedby": `${textareaId.value}-hint`
        };

    }

    return {};

});

</script>


<template>

    <div class="flex min-w-0 flex-col gap-1.5">

        <label
            v-if="label"
            :for="textareaId"
            class="text-sm font-medium text-ink"
        >

            {{ label }}

            <span
                v-if="required"
                class="text-danger"
            >*</span>

        </label>


        <textarea
            v-bind="{ ...$attrs, ...descriptionAttributes }"
            :id="textareaId"
            v-model="model"
            :placeholder="placeholder"
            :rows="rows"
            :disabled="disabled"
            :required="required"
            :aria-invalid="!!error"
            :class="
                error
                    ? 'border-danger focus:ring-danger/10'
                    : 'border-line focus:border-brand-purple focus:ring-brand-purple/10'
            "
            class="
                w-full min-h-24 resize-y
                rounded-control border bg-surface
                px-3.5 py-2.5
                text-sm leading-6 text-ink
                placeholder:text-muted/60
                transition-colors
                focus:outline-none focus:ring-4
                disabled:bg-panel disabled:opacity-60
            "
        />


        <p
            v-if="error"
            :id="`${textareaId}-error`"
            role="alert"
            class="text-xs text-danger"
        >

            {{ error }}

        </p>


        <p
            v-else-if="hint"
            :id="`${textareaId}-hint`"
            class="text-xs text-muted"
        >

            {{ hint }}

        </p>

    </div>

</template>