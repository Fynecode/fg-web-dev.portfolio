<template>
  <admin-nav />
  <main class="w-full min-h-screen text-white px-6 py-12 pt-20 flex justify-center">
    <section class="w-full max-w-3xl bg-white/5 border border-white/10 rounded-xl p-6 md:p-10">
      <header class="mb-8 flex items-start justify-between gap-6">
        <div>
          <h1 class="text-3xl font-semibold">Profile</h1>
          <p class="text-white/60 text-sm mt-1">Basic account information</p>
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            class="bg-white/10 hover:bg-white/20 transition p-2 rounded"
            @click="openModal('details')"
            aria-label="Edit profile"
            title="Edit profile"
          >
            <UserPen class="w-4 h-4" />
          </button>
          <button
            type="button"
            class="bg-white/10 hover:bg-white/20 transition p-2 rounded"
            @click="openModal('email')"
            aria-label="Change email"
            title="Change email"
          >

            <Mail class="w-4 h-4" />

          </button>
          <button
            type="button"
            class="bg-white/10 hover:bg-white/20 transition p-2 rounded"
            @click="openModal('password')"
            aria-label="Change password"
            title="Change password"
          >
            <Lock class="w-4 h-4" />
          </button>
        </div>
      </header>

      <div v-if="user" class="space-y-6">
        <div class="flex items-center gap-4">
          <User class="w-5 h-5 text-white/70" />
          <div>
            <p class="text-white/60 text-xs uppercase tracking-wide">Name</p>
            <p class="text-lg">{{ user.name }}</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <Mail class="w-5 h-5 text-white/70" />
          <div>
            <p class="text-white/60 text-xs uppercase tracking-wide">Email</p>
            <p class="text-lg">{{ user.email }}</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <Shield class="w-5 h-5 text-white/70" />
          <div>
            <p class="text-white/60 text-xs uppercase tracking-wide">Role</p>
            <p class="text-lg capitalize">{{ adminStore.admin?.role }}</p>
          </div>
        </div>

      </div>

      <div v-else class="text-white/60">Loading profile…</div>
    </section>
  </main>

  <Teleport to="body">
    <editAdminProfile
      v-if="modalOpen"
      :initial-tab="activeTab"
      @close="modalOpen = false"
    />
  </Teleport>
</template>


<script setup lang="ts">

import { computed, ref } from "vue";

import {
    User,
    Mail,
    Shield,
    UserPen,
    Lock
} from "lucide-vue-next";

import AdminNav from "@/components/admin-nav.vue";

import EditAdminProfile from
    "@/components/admin-comps/edit-admin-profile.vue";

import { useAdminStore } from
    "@/features/admin/admin.store";

import type { AdminEditTab } from
    "@/features/admin/admin.types";


const adminStore = useAdminStore();

const user = computed(() => adminStore.profile);

const modalOpen = ref(false);

const activeTab = ref<AdminEditTab>("details");


function openModal(tab: AdminEditTab): void {

    activeTab.value = tab;

    modalOpen.value = true;

}

</script>