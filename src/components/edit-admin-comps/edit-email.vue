
<script setup lang="ts">

import { ref, reactive } from "vue";

import { Eye, EyeOff } from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useAdminStore } from
    "@/features/admin/admin.store";

import type { ChangeEmailInput } from
    "@/features/admin/admin.types";

import ErrorMessage from "../error-message.vue";


const adminStore = useAdminStore();

const toast = useToast();

const errorMsg = ref("");

const showPassword = ref(false);


const emit = defineEmits<{
    success: [];
}>();


const form = reactive<ChangeEmailInput>({

    email: adminStore.profile?.email ?? "",

    currentPassword: ""

});


async function handleUpdateEmail(): Promise<void> {

    if (adminStore.isUpdating) {
        return;
    }

    errorMsg.value = "";


    const email = form.email.trim();


    if (!email || !form.currentPassword) {

        errorMsg.value = "Please fill all fields.";

        return;

    }


    if (
        email.toLowerCase() ===
        adminStore.profile?.email.toLowerCase()
    ) {

        errorMsg.value =
            "Please enter a different email address.";

        return;

    }


    try {

        const result = await adminStore.changeEmail({

            email,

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

    <div class="form-section">

        <h2>Change email</h2>

        <ErrorMessage
            v-if="errorMsg"
            :msg="errorMsg"
        />

        <p class="text-sm text-white/60 text-center">

            Changing your email will require you
            to log in again.

        </p>


        <form @submit.prevent="handleUpdateEmail">

            <div class="input-wrapper">

                <input
                    v-model="form.email"
                    type="email"
                    placeholder="New email address"
                    aria-label="New email address"
                    autocomplete="email"
                    :disabled="adminStore.isUpdating"
                    required
                />

            </div>


            <div class="input-wrapper">

                <input
                    v-model="form.currentPassword"
                    :type="showPassword ? 'text' : 'password'"
                    placeholder="Current password"
                    aria-label="Current password"
                    autocomplete="current-password"
                    :disabled="adminStore.isUpdating"
                    required
                />

                <button
                    type="button"
                    class="toggle-btn"
                    :aria-label="
                        showPassword
                            ? 'Hide password'
                            : 'Show password'
                    "
                    @click="showPassword = !showPassword"
                >

                    <component
                        :is="showPassword ? EyeOff : Eye"
                    />

                </button>

            </div>


            <button
                type="submit"
                :disabled="adminStore.isUpdating"
            >

                {{
                    adminStore.isUpdating
                        ? "Saving..."
                        : "Change email"
                }}

            </button>

        </form>

    </div>

</template>

<style scoped src="@/assets/admin-form.css"></style>