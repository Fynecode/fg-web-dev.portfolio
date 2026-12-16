
<script setup lang="ts">

import { ref, watch } from "vue";

import {
    UserPen,
    Mail,
    Lock,
    X
} from "lucide-vue-next";

import EditProfile from
    "../edit-admin-comps/edit-profile.vue";

import EditEmail from
    "../edit-admin-comps/edit-email.vue";

import EditPassword from
    "../edit-admin-comps/edit-password.vue";

import { useAdminStore } from
    "@/features/admin/admin.store";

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

const activeTab = ref<AdminEditTab>(
    props.initialTab
);


const tabs = [

    {
        id: "details",
        label: "Edit profile",
        icon: UserPen
    },

    {
        id: "email",
        label: "Change email",
        icon: Mail
    },

    {
        id: "password",
        label: "Change password",
        icon: Lock
    }

] as const;


watch(
    () => props.initialTab,
    tab => {
        activeTab.value = tab;
    }
);

</script>


<template>

    <div class="overlay">

        <div
            class="container"
            role="dialog"
            aria-modal="true"
            aria-label="Edit administrator"
        >

            <div class="controls">

                <button
                    v-for="tab in tabs"
                    :key="tab.id"
                    type="button"
                    class="close-btn"
                    :class="{ active: activeTab === tab.id }"
                    :title="tab.label"
                    :aria-label="tab.label"
                    :aria-pressed="activeTab === tab.id"
                    :disabled="adminStore.isUpdating"
                    @click="activeTab = tab.id"
                >

                    <component :is="tab.icon" />

                </button>


                <button
                    type="button"
                    class="close-btn"
                    aria-label="Close dialog"
                    :disabled="adminStore.isUpdating"
                    @click="emit('close')"
                >

                    <X />

                </button>

            </div>


            <EditProfile
                v-if="activeTab === 'details'"
                @success="emit('close')"
            />

            <EditEmail
                v-else-if="activeTab === 'email'"
                @success="emit('close')"
            />

            <EditPassword
                v-else
                @success="emit('close')"
            />

        </div>

    </div>

</template>

<style scoped>
.overlay {
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10001;
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
}

.container {
  width: min(90vw, 640px);
min-height: 440px;
max-height: 90vh;
overflow-y: auto;
  background-color: var(--off-color);
  border-radius: 10px;
  position: relative;
}

.controls {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  flex-direction: row;
  gap: 1.5rem;
}

.controls svg {
  width: 15px;
  height: auto;
}

.close-btn {
  height: 28px;
  width: 28px;
  text-align: center;
  background-color: transparent;
  border: 0;
  outline: 0;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn.active {
  color: var(--secondary);
}
</style>
