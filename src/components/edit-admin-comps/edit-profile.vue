
<script setup lang="ts">

import { ref, reactive } from "vue";

import { useToast } from "vue-toastification";

import { useAdminStore } from
    "@/features/admin/admin.store";

import type { UpdateAdminInput } from
    "@/features/admin/admin.types";

import ErrorMessage from "../error-message.vue";


const adminStore = useAdminStore();

const toast = useToast();

const errorMsg = ref("");


const emit = defineEmits<{
    success: [];
}>();


const form = reactive<UpdateAdminInput>({

    name: adminStore.profile?.name ?? ""

});


async function handleUpdate(): Promise<void> {

    if (adminStore.isUpdating) {
        return;
    }

    errorMsg.value = "";


    const name = form.name.trim();

    if (!name) {

        errorMsg.value = "Name is required.";

        return;

    }


    try {

        await adminStore.updateAdmin({
            name
        });

        toast.success("Profile updated successfully.");

        emit("success");

    } catch (error: unknown) {

        errorMsg.value =
            error instanceof Error
                ? error.message
                : "Unable to update profile.";

    }

}

</script>


<template>

    <div class="form-section">

        <h2>Edit profile</h2>

        <ErrorMessage
            v-if="errorMsg"
            :msg="errorMsg"
        />

        <form @submit.prevent="handleUpdate">

            <input
                v-model="form.name"
                type="text"
                placeholder="Name"
                aria-label="Name"
                autocomplete="name"
                :disabled="adminStore.isUpdating"
                required
            />

            <button
                type="submit"
                :disabled="adminStore.isUpdating"
            >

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