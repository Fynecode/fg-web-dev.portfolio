<template>
  <main class="admin-login" aria-label="Admin Login Page">
    <form @submit.prevent="handleSubmit" class="form-container" aria-label="Admin Login Form">
      <div class="form-header">
        <h2 class="text-white text-4xl">Login</h2>
      </div>
      <div>
        <div class="floating-label">
          <input ref="emailInput" v-model="form.email" type="email" id="email" name="email" placeholder="" autocomplete="username" aria-label="Email address" required/>
          <label for="email">Email</label>
        </div>
        <div class="floating-label">
          <input ref="passwordInput" v-model="form.password" :type="passType" id="password" name="password" placeholder="" autocomplete="current-password" aria-label="Password" required/>
          <label for="password">Password</label>
          <component :is="passType === 'password'? Eye : EyeOff" class="icon" @click="togglePassType" />
        </div>
        <button type="submit" :disabled="auth.isLoggingIn" class="bg-white p-2 w-[60%] cursor-pointer hover:bg-white/90 transition-all rounded flex flex-row gap-2 justify-center items-center" aria-label="Submit login form"><loader2 :class="auth.isLoggingIn? 'animate-spin':'hidden'"/> {{ auth.isLoggingIn ? "Logging in..." : "Login" }} </button>
        <RouterLink to="/forgot-password" class="text-sm text-white/70 hover:text-white underline underline-offset-4">
          Forgot password?
        </RouterLink>
      </div>
    </form>
  </main>

</template>


<script setup lang="ts">

import { ref, reactive } from "vue";

import {
    Eye,
    EyeOff,
    Loader2
} from "lucide-vue-next";

import { useToast } from "vue-toastification";

import { useAuthStore } from
    "@/features/auth/auth.store";

import type { LoginInput } from
    "@/features/auth/auth.types";


const toast = useToast();

const auth = useAuthStore();


const form = reactive<LoginInput>({

    email: "",

    password: ""

});


const passType = ref<"password" | "text">(
    "password"
);


function togglePassType(): void {

    passType.value =
        passType.value === "password"
            ? "text"
            : "password";

}


async function handleSubmit(): Promise<void> {

    if (auth.isLoggingIn) {
        return;
    }


    try {

        const admin = await auth.login({

            email: form.email.trim(),

            password: form.password

        });


        form.password = "";

        toast.success(`Welcome back, ${admin.name}`);

    } catch (error: unknown) {

        toast.error(
            error instanceof Error
                ? error.message
                : "Unable to log in."
        );

    }

}

</script>