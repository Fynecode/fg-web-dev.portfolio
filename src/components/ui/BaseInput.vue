<script setup lang="ts">

import { computed, ref, useId } from "vue";

import { Eye, EyeOff } from "lucide-vue-next";


defineOptions({

    inheritAttrs: false

});


interface Props {

    id?: string;

    label?: string;

    type?: "text" | "email" | "password" | "url" | "tel" | "search";

    placeholder?: string;

    error?: string;

    hint?: string;

    disabled?: boolean;

    required?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    type: "text",

    disabled: false,

    required: false,

    placeholder: ""

});


const model = defineModel<string>({

    required: true

});


const generatedId = useId();


const inputId = computed(() =>

    props.id ?? generatedId

);


const passwordVisible = ref(false);


const inputType = computed(() => {

    if (props.type === "password" && passwordVisible.value) {

        return "text";

    }

    return props.type;

});


const descriptionAttributes = computed(() => {

    if (props.error) {

        return {
            "aria-describedby": `${inputId.value}-error`
        };

    }

    if (props.hint) {

        return {
            "aria-describedby": `${inputId.value}-hint`
        };

    }

    return {};

});

</script>


<template>

    <div class="flex w-full flex-col gap-1.5">

        <label
            v-if="label"
            :for="inputId"
            class="text-sm font-semibold text-ink"
        >

            {{ label }}

            <span
                v-if="required"
                class="text-danger"
                aria-hidden="true"
            >
                *
            </span>

        </label>


        <div class="relative">

            <div
                v-if="$slots.icon"
                class="
                    pointer-events-none absolute inset-y-0
                    left-3 flex items-center text-muted
                "
                aria-hidden="true"
            >

                <slot name="icon" />

            </div>


            <input
                v-bind="$attrs"
                v-bind="descriptionAttributes"
                :id="inputId"
                v-model="model"
                :type="inputType"
                :placeholder="placeholder"
                :disabled="disabled"
                :required="required"
                :aria-invalid="!!error"
                :class="[
                    error
                        ? 'border-danger focus:ring-danger/10'
                        : 'border-line focus:border-brand-purple focus:ring-brand-purple/10',

                    $slots.icon ? 'pl-10' : 'pl-3.5',

                    type === 'password' ? 'pr-11' : 'pr-3.5'
                ]"
                class="
                    w-full min-h-11 rounded-control
                    border bg-surface py-2.5
                    text-sm text-ink
                    placeholder:text-muted/60
                    transition-colors
                    focus:outline-none focus:ring-4
                    disabled:bg-panel disabled:opacity-60
                "
            />


            <button
                v-if="type === 'password'"
                type="button"
                :disabled="disabled"
                :aria-label="
                    passwordVisible
                        ? 'Hide password'
                        : 'Show password'
                "
                :aria-pressed="passwordVisible"
                class="
                    absolute inset-y-0 right-3
                    flex items-center text-muted
                    hover:text-ink
                "
                @click="passwordVisible = !passwordVisible"
            >

                <EyeOff
                    v-if="passwordVisible"
                    :size="18"
                />

                <Eye
                    v-else
                    :size="18"
                />

            </button>

        </div>


        <p
            v-if="error"
            :id="`${inputId}-error`"
            class="text-xs text-danger"
            role="alert"
        >

            {{ error }}

        </p>


        <p
            v-else-if="hint"
            :id="`${inputId}-hint`"
            class="text-xs text-muted"
        >

            {{ hint }}

        </p>

    </div>

</template>