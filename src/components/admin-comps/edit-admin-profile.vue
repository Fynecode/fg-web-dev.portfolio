<script setup lang="ts">

import { computed } from "vue";


// UI components

import BaseModal from "@/components/ui/BaseModal.vue";


// Account forms

import EditProfile from
    "../edit-admin-comps/edit-profile.vue";

import EditEmail from
    "../edit-admin-comps/edit-email.vue";

import EditPassword from
    "../edit-admin-comps/edit-password.vue";


// Store

import { useAdminStore } from
    "@/features/admin/admin.store";


// Types

import type { AdminEditTab } from
    "@/features/admin/admin.types";


const props = withDefaults(

    defineProps<{

        initialTab?: AdminEditTab;

    }>(),

    {

        initialTab: "details"

    }

);


const emit = defineEmits<{

    close: [];

}>();


const adminStore = useAdminStore();


// Modal visibility

const open = computed<boolean>({

    get: () => true,

    set: (value) => {

        if (!value && !adminStore.isUpdating) {

            emit("close");

        }

    }

});


// Modal configuration

const modalConfig = {

    details: {

        title: "Edit profile",

        description: "Update your personal information.",

        component: EditProfile

    },

    email: {

        title: "Change email",

        description: "Update the email used to access your account.",

        component: EditEmail

    },

    password: {

        title: "Change password",

        description: "Update your administrator password.",

        component: EditPassword

    }

} as const;


const currentModal = computed(() =>

    modalConfig[props.initialTab]

);

</script>


<template>

    <BaseModal
        v-model="open"
        :title="currentModal.title"
        :description="currentModal.description"
        :dismissible="!adminStore.isUpdating"
        size="md"
    >

        <component
            :is="currentModal.component"
            :key="initialTab"
            @success="emit('close')"
            @cancel="open = false"
        />

    </BaseModal>

</template>