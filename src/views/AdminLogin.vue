<script setup lang="ts">

import { reactive, ref } from "vue";

import {
    Mail,
    LockKeyhole,
    ArrowRight,
    AlertCircle
} from "lucide-vue-next";

import { useToast } from "vue-toastification";

import BaseCard from "@/components/ui/BaseCard.vue";
import BaseInput from "@/components/ui/BaseInput.vue";
import BaseButton from "@/components/ui/BaseButton.vue";

import { useAuthStore } from "@/features/auth/auth.store";

import type { LoginInput } from "@/features/auth/auth.types";


const toast = useToast();

const auth = useAuthStore();


const form = reactive<LoginInput>({

    email: "",

    password: ""

});


const errorMessage = ref("");


// Authentication

async function handleSubmit(): Promise<void> {

    if (auth.isLoggingIn) {

        return;

    }


    errorMessage.value = "";


    try {

        const admin = await auth.login({

            email: form.email.trim(),

            password: form.password

        });


        form.password = "";


        toast.success(`Welcome back, ${admin.name}`);

    } catch (error: unknown) {

        errorMessage.value =
            error instanceof Error
                ? error.message
                : "Unable to sign in. Please try again.";

    }

}

</script>


<template>

    <main
        class="w-full"
        aria-labelledby="login-title"
    >

        <BaseCard
            padding="lg"
            elevated
        >

            <!-- Form header -->

            <header class="mb-8">

                <div
                    class="
                        mb-6 flex size-12 items-center
                        justify-center rounded-card
                        bg-brand-soft text-brand-purple
                    "
                    aria-hidden="true"
                >

                    <LockKeyhole :size="23" />

                </div>


                <h1
                    id="login-title"
                    class="
                        font-display text-3xl
                        font-bold tracking-tight text-ink
                    "
                >

                    Welcome back.

                </h1>


                <p class="mt-2 text-sm leading-6 text-muted">

                    Sign in to your admin workspace.

                </p>

            </header>


            <!-- Login form -->

            <form
                class="flex flex-col gap-5"
                aria-label="Admin login"
                @submit.prevent="handleSubmit"
            >

                <BaseInput
                    v-model="form.email"
                    id="login-email"
                    name="email"
                    label="Email address"
                    type="email"
                    autocomplete="username"
                    placeholder="Enter your email address"
                    :disabled="auth.isLoggingIn"
                    required
                >

                    <template #icon>

                        <Mail :size="17" />

                    </template>

                </BaseInput>


                <BaseInput
                    v-model="form.password"
                    id="login-password"
                    name="password"
                    label="Password"
                    type="password"
                    autocomplete="current-password"
                    placeholder="Enter your password"
                    :disabled="auth.isLoggingIn"
                    required
                />


                <!-- Authentication error -->

                <div
                    v-if="errorMessage"
                    role="alert"
                    class="
                        flex items-start gap-3
                        rounded-control border border-danger/15
                        bg-danger-soft p-3.5 text-danger
                    "
                >

                    <AlertCircle
                        :size="18"
                        class="mt-0.5 shrink-0"
                        aria-hidden="true"
                    />


                    <p class="text-sm leading-5">

                        {{ errorMessage }}

                    </p>

                </div>


                <!-- Submit -->

                <BaseButton
                    type="submit"
                    size="lg"
                    block
                    :loading="auth.isLoggingIn"
                    loading-text="Signing in..."
                    class="mt-2"
                >

                    Sign in

                    <template #trailing-icon>

                        <ArrowRight :size="17" />

                    </template>

                </BaseButton>

            </form>

        </BaseCard>


        <!-- Access notice -->

        <p
            class="
                mt-6 text-center text-xs
                leading-5 text-muted
            "
        >

            Restricted to authorized administrators.

        </p>

    </main>

</template>