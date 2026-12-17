<script setup lang="ts">

import { ref, reactive } from "vue";

import { Info, Mail } from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import FormError from "@/components/ui/FormError.vue";


// Store

import { useAdminStore } from
    "@/features/admin/admin.store";


// Types

import type { ChangeEmailInput } from
    "@/features/admin/admin.types";


const adminStore = useAdminStore();

const toast = useToast();


const emit = defineEmits<{

    success: [];

    cancel: [];

}>();


const errorMsg = ref("");


const errors = reactive({

    email: "",

    currentPassword: ""

});


const form = reactive<ChangeEmailInput>({

    email: adminStore.profile?.email ?? "",

    currentPassword: ""

});


// Validation

function validateForm(): boolean {

    const email = form.email.trim();


    errors.email = "";

    errors.currentPassword = "";


    if (!email) {

        errors.email = "An email address is required.";

    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        errors.email = "Enter a valid email address.";

    } else if (

        email.toLowerCase() ===
        adminStore.profile?.email.toLowerCase()

    ) {

        errors.email = "Enter a different email address.";

    }


    if (!form.currentPassword) {

        errors.currentPassword =
            "Your current password is required.";

    }


    return !(
        errors.email ||
        errors.currentPassword
    );

}


// Update email

async function handleUpdateEmail(): Promise<void> {

    if (adminStore.isUpdating) return;


    errorMsg.value = "";


    if (!validateForm()) return;


    try {

        const result = await adminStore.changeEmail({

            email: form.email.trim(),

            currentPassword: form.currentPassword

        });


        form.currentPassword = "";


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
                : "Unable to change email.";

    }

}

</script>


<template>

    <form
        class="flex flex-col gap-5"
        novalidate
        @submit.prevent="handleUpdateEmail"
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

                Changing your email will end your current
                session. You will need to sign in again
                using your new email address.

            </p>

        </div>


        <BaseInput
            v-model="form.email"
            label="New email address"
            type="email"
            name="email"
            autocomplete="email"
            placeholder="Enter new email address"
            :error="errors.email"
            :disabled="adminStore.isUpdating"
            required
            @update:model-value="errors.email = ''"
        >

            <template #icon>

                <Mail :size="17" />

            </template>

        </BaseInput>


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

                Change email

            </BaseButton>

        </footer>

    </form>

</template>