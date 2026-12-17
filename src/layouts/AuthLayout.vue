<script setup lang="ts">
import { RouterView } from "vue-router";
</script>

<template>

    <div
        class="
            admin-shell grid min-h-dvh
            lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]
        "
    >

        <!-- Brand panel -->

        <section
            class="
                relative hidden min-h-dvh
                flex-col justify-between
                overflow-hidden p-10 text-white
                lg:flex xl:p-14
            "
            style="
                background: linear-gradient(
                    145deg,
                    #101f3d 0%,
                    #30205e 55%,
                    #8a3fe0 100%
                );
            "
        >

            <div
                class="
                    pointer-events-none absolute
                    -bottom-40 -right-40 size-[520px]
                    rounded-full border border-white/10
                    bg-brand-pink/10
                "
                aria-hidden="true"
            ></div>

            <div
                class="
                    pointer-events-none absolute
                    -bottom-20 -right-20 size-[360px]
                    rounded-full border border-white/15
                "
                aria-hidden="true"
            ></div>

            <div class="relative">

                <span
                    class="
                        font-display text-3xl
                        font-bold tracking-tight
                    "
                >
                    Fynecode.
                </span>

            </div>

            <div class="relative max-w-lg">

                <p
                    class="
                        mb-5 text-xs font-semibold uppercase
                        tracking-[0.2em] text-white/70
                    "
                >
                    Admin workspace
                </p>

                <h1
                    class="
                        font-display text-4xl font-bold
                        leading-tight xl:text-5xl
                    "
                >
                    Manage your digital presence.
                </h1>

                <p
                    class="
                        mt-5 max-w-sm text-base
                        leading-7 text-white/75
                    "
                >
                    Your projects and account,
                    all in one place.
                </p>

            </div>

            <p class="relative text-xs text-white/60">
                Fynecode Development
            </p>

        </section>

        <!-- Authentication content -->

        <div
            class="
                flex min-h-dvh flex-col
                items-center justify-center
                px-5 py-10 sm:px-10
            "
        >

            <div class="mb-8 text-center lg:hidden">

                <span
                    class="
                        font-display text-3xl
                        font-bold tracking-tight text-ink
                    "
                >
                    Fyne<span class="text-brand-gradient">code.</span>
                </span>

                <p
                    class="
                        mt-2 text-xs font-semibold
                        uppercase tracking-widest text-muted
                    "
                >
                    Admin workspace
                </p>

            </div>

            <div class="w-full max-w-md">

                <RouterView />

            </div>

        </div>

    </div>

</template>