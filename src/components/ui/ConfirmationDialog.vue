<script setup lang="ts">

import { AlertTriangle, Info } from "lucide-vue-next";

import BaseModal from "@/components/ui/BaseModal.vue";
import BaseButton from "@/components/ui/BaseButton.vue";


interface Props {

    title: string;
    description: string;
    confirmText?: string;
    loadingText?: string;
    variant?: "primary" | "danger";
    loading?: boolean;

}


const props = withDefaults(defineProps<Props>(), {

    confirmText: "Confirm",
    loadingText: "Processing...",
    variant: "danger",
    loading: false

});


const open = defineModel<boolean>({
    required: true
});


const emit = defineEmits<{

    confirm: [];

}>();


function confirm(): void {

    if (!props.loading) {

        emit("confirm");

    }

}

</script>


<template>

    <BaseModal
        v-model="open"
        :title="title"
        size="sm"
        :dismissible="!loading"
    >

        <div class="flex items-start gap-4">

            <div
                :class="
                    variant === 'danger'
                        ? 'bg-danger-soft text-danger'
                        : 'bg-brand-soft text-brand-purple'
                "
                class="
                    flex size-11 shrink-0 items-center
                    justify-center rounded-control
                "
                aria-hidden="true"
            >

                <AlertTriangle
                    v-if="variant === 'danger'"
                    :size="22"
                />

                <Info
                    v-else
                    :size="22"
                />

            </div>


            <p class="text-sm leading-6 text-muted">

                {{ description }}

            </p>

        </div>


        <template #footer>

            <BaseButton
                variant="secondary"
                :disabled="loading"
                @click="open = false"
            >

                Cancel

            </BaseButton>


            <BaseButton
                :variant="variant"
                :loading="loading"
                :loading-text="loadingText"
                @click="confirm"
            >

                {{ confirmText }}

            </BaseButton>

        </template>

    </BaseModal>

</template>