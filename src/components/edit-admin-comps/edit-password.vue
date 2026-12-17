<script setup lang="ts">

import { ref, reactive, computed } from "vue";

import {
    Info,
    CheckCircle2,
    Circle
} from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import FormError from "@/components/ui/FormError.vue";


// Store

import { useAdminStore } from
    "@/features/admin/admin.store";


// Types

import type { ChangePasswordInput } from
    "@/features/admin/admin.types";


const adminStore = useAdminStore();

const toast = useToast();


const emit = defineEmits<{

    success: [];

    cancel: [];

}>();


const errorMsg = ref("");


// Form state

const form = reactive<
    ChangePasswordInput & {
        confirmPassword: string;
    }
>({

    currentPassword: "",

    newPassword: "",

    confirmPassword: ""

});


const errors = reactive({

    currentPassword: "",

    newPassword: "",

    confirmPassword: ""

});


// Password requirements

const hasMinimumLength = computed(() =>

    Array.from(form.newPassword).length >= 8

);


const hasValidByteLength = computed(() =>

    new TextEncoder().encode(
        form.newPassword
    ).byteLength <= 72

);


const passwordsMatch = computed(() =>

    !!form.newPassword &&
    form.newPassword === form.confirmPassword

);


const requirements = computed(() => [

    {

        label: "At least 8 characters",

        valid: hasMinimumLength.value

    },

    {

        label: "No more than 72 UTF-8 bytes",

        valid:
            !!form.newPassword &&
            hasValidByteLength.value

    },

    {

        label: "Passwords match",

        valid: passwordsMatch.value

    }

]);


// Validation

function validateForm(): boolean {

    errors.currentPassword = "";

    errors.newPassword = "";

    errors.confirmPassword = "";


    if (!form.currentPassword) {

        errors.currentPassword =
            "Your current password is required.";

    }


    if (!hasMinimumLength.value) {

        errors.newPassword =
            "Password must contain at least 8 characters.";

    } else if (!hasValidByteLength.value) {

        errors.newPassword =
            "Password must not exceed 72 UTF-8 bytes.";

    }


    if (!passwordsMatch.value) {

        errors.confirmPassword =
            "Passwords do not match.";

    }


    return !(

        errors.currentPassword ||
        errors.newPassword ||
        errors.confirmPassword

    );

}


// Update password

async function handleUpdatePassword(): Promise<void> {

    if (adminStore.isUpdating) return;


    errorMsg.value = "";


    if (!validateForm()) return;


    try {

        const result = await adminStore.changePassword({

            currentPassword: form.currentPassword,

            newPassword: form.newPassword

        });


        form.currentPassword = "";

        form.newPassword = "";

        form.confirmPassword = "";


        toast.success(

            result.requiresLogin

                ? `${result.message} Please log in again.`

                : result.message

        );


        emit("success");

    } catch (error: unknown) {

        errorMsg.value =
            error instanceof Error
                ? error.message
                : "Unable to change password.";

    }

}

</script>


<template>

    <form
        class="flex flex-col gap-5"
        novalidate
        @submit.prevent="handleUpdatePassword"
    >

        <!-- Session information -->

        <div
            class="
                flex items-start gap-3
                rounded-control bg-warning-soft
                p-4 text-warning
            "
        >

            <Info
                :size="19"
                class="mt-0.5 shrink-0"
                aria-hidden="true"
            />


            <p class="text-sm leading-6">

                Changing your password will end your
                current session. You will need to
                sign in again.

            </p>

        </div>


        <!-- Current password -->

        <BaseInput
            v-model="form.currentPassword"
            label="Current password"
            type="password"
            name="current-password"
            autocomplete="current-password"
            placeholder="Enter current password"
            :error="errors.currentPassword"
            :disabled="adminStore.isUpdating"
            required
            @update:model-value="errors.currentPassword = ''"
        />


        <!-- New password -->

        <BaseInput
            v-model="form.newPassword"
            label="New password"
            type="password"
            name="new-password"
            autocomplete="new-password"
            placeholder="Enter new password"
            :error="errors.newPassword"
            :disabled="adminStore.isUpdating"
            required
            @update:model-value="
                errors.newPassword = '';
                errors.confirmPassword = '';
            "
        />


        <!-- Confirm password -->

        <BaseInput
            v-model="form.confirmPassword"
            label="Confirm new password"
            type="password"
            name="confirm-password"
            autocomplete="new-password"
            placeholder="Repeat new password"
            :error="errors.confirmPassword"
            :disabled="adminStore.isUpdating"
            required
            @update:model-value="errors.confirmPassword = ''"
        />


        <!-- Password requirements -->

        <div
            class="
                flex flex-col gap-3
                rounded-control bg-panel p-4
            "
        >

            <p class="text-xs font-semibold text-ink">

                Password requirements

            </p>


            <div
                v-for="requirement in requirements"
                :key="requirement.label"
                class="flex items-center gap-2"
                :class="
                    requirement.valid
                        ? 'text-success'
                        : 'text-muted'
                "
            >

                <CheckCircle2
                    v-if="requirement.valid"
                    :size="16"
                    class="shrink-0"
                    aria-hidden="true"
                />


                <Circle
                    v-else
                    :size="16"
                    class="shrink-0"
                    aria-hidden="true"
                />


                <span class="text-xs">

                    {{ requirement.label }}

                    <span class="sr-only">

                        {{
                            requirement.valid
                                ? "(met)"
                                : "(not met)"
                        }}

                    </span>

                </span>

            </div>

        </div>


        <FormError :message="errorMsg" />


        <footer
            class="
                flex flex-wrap justify-end
                gap-3 border-t border-line pt-5
            "
        >

            <BaseButton
                variant="secondary"
                :disabled="adminStore.isUpdating"
                @click="emit('cancel')"
            >

                Cancel

            </BaseButton>


            <BaseButton
                type="submit"
                :loading="adminStore.isUpdating"
                loading-text="Updating..."
            >

                Change password

            </BaseButton>

        </footer>

    </form>

</template>