<script setup lang="ts">

import { ref, reactive, computed } from "vue";

import { Save } from "lucide-vue-next";

import { useToast } from "vue-toastification";


// UI components

import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";
import FormError from "@/components/ui/FormError.vue";


// Store

import { useAdminStore } from
    "@/features/admin/admin.store";


// Types

import type { UpdateAdminInput } from
    "@/features/admin/admin.types";


const adminStore = useAdminStore();

const toast = useToast();


const emit = defineEmits<{

    success: [];

    cancel: [];

}>();


const errorMsg = ref("");

const nameError = ref("");


const form = reactive<UpdateAdminInput>({

    name: adminStore.profile?.name ?? ""

});


const isDirty = computed(() =>

    form.name.trim() !==
    (adminStore.profile?.name ?? "")

);


// Update profile

async function handleUpdate(): Promise<void> {

    if (
        adminStore.isUpdating ||
        !isDirty.value
    ) {

        return;

    }


    errorMsg.value = "";

    nameError.value = "";


    const name = form.name.trim();


    if (!name) {

        nameError.value = "Name is required.";

        return;

    }


    try {

        await adminStore.updateAdmin({ name });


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

    <form
        class="flex flex-col gap-5"
        novalidate
        @submit.prevent="handleUpdate"
    >

        <BaseInput
            v-model="form.name"
            label="Full name"
            placeholder="Enter your full name"
            autocomplete="name"
            name="name"
            :error="nameError"
            :disabled="adminStore.isUpdating"
            required
            @update:model-value="nameError = ''"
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
                :disabled="!isDirty"
                :loading="adminStore.isUpdating"
                loading-text="Saving..."
            >

                <template #icon>

                    <Save :size="16" />

                </template>

                Save changes

            </BaseButton>

        </footer>

    </form>

</template>