
<script setup lang="ts">

import { ref, reactive } from "vue";

import { Eye, EyeOff } from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useAdminStore } from
    "@/features/admin/admin.store";

import type { ChangePasswordInput } from
    "@/features/admin/admin.types";

import ErrorMessage from "../error-message.vue";


const adminStore = useAdminStore();

const toast = useToast();

const errorMsg = ref("");


const emit = defineEmits<{
    success: [];
}>();


const form = reactive<
    ChangePasswordInput & {
        confirmPassword: string;
    }
>({

    currentPassword: "",

    newPassword: "",

    confirmPassword: ""

});


const showCurrent = ref(false);

const showNew = ref(false);

const showConfirm = ref(false);


function validateForm(): boolean {

    errorMsg.value = "";


    if (
        !form.currentPassword ||
        !form.newPassword ||
        !form.confirmPassword
    ) {

        errorMsg.value = "Please fill all fields.";

        return false;

    }


    if (Array.from(form.newPassword).length < 8) {

        errorMsg.value =
            "Password must contain at least 8 characters.";

        return false;

    }


    const passwordBytes = new TextEncoder().encode(
        form.newPassword
    ).byteLength;


    if (passwordBytes > 72) {

        errorMsg.value =
            "Password must not exceed 72 UTF-8 bytes.";

        return false;

    }


    if (form.newPassword !== form.confirmPassword) {

        errorMsg.value = "Passwords do not match.";

        return false;

    }


    return true;

}


async function handleUpdatePassword(): Promise<void> {

    if (adminStore.isUpdating || !validateForm()) {
        return;
    }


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
  <div class="form-section">
    <h2>Change Password</h2>
    <ErrorMessage
      v-if="errorMsg"
      :msg="errorMsg"
    />

    <p class="text-sm text-white/60 text-center">

        Changing your password will require you
        to log in again.

    </p>

    <form @submit.prevent="handleUpdatePassword">
      <!-- Current Password -->
      <div class="input-wrapper">
        <input
          :type="showCurrent ? 'text' : 'password'"
          placeholder="Current Password"
          v-model="form.currentPassword"
          autocomplete="current-password"
          :disabled="adminStore.isUpdating"
          required
        />
        <button type="button" class="toggle-btn" @click="showCurrent = !showCurrent">
          <component :is="showCurrent ? EyeOff : Eye" />
        </button>
      </div>

      <!-- New Password -->
      <div class="input-wrapper">
        <input
          :type="showNew ? 'text' : 'password'"
          placeholder="New Password"
          v-model="form.newPassword"
          autocomplete="new-password"
          :disabled="adminStore.isUpdating"
          required
        />
        <button type="button" class="toggle-btn" @click="showNew = !showNew">
          <component :is="showNew ? EyeOff : Eye" />
        </button>
      </div>

      <!-- Confirm Password -->
      <div class="input-wrapper">
        <input
          :type="showConfirm ? 'text' : 'password'"
          placeholder="Confirm Password"
          v-model="form.confirmPassword"
          autocomplete="new-password"
          :disabled="adminStore.isUpdating"
          required
        />
        <button type="button" class="toggle-btn" @click="showConfirm = !showConfirm">
          <component :is="showConfirm ? EyeOff : Eye" />
        </button>
      </div>

      <button type="submit" :disabled="adminStore.isUpdating">
        {{
          adminStore.isUpdating
            ? "Saving..."
            : "Save"
        }}
      </button>
    </form>
  </div>
</template>

<style scoped src="@/assets/admin-form.css"></style>