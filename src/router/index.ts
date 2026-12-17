import {
    createRouter,
    createWebHistory
} from "vue-router";

import type { RouteRecordRaw } from "vue-router";

import { useAuthStore } from "@/features/auth/auth.store";

const routes: RouteRecordRaw[] = [

    // Guest routes

    {
        path: "/",

        component: () =>
            import("@/layouts/AuthLayout.vue"),

        meta: {
            guestOnly: true
        },

        children: [

            {
                path: "",

                name: "login",

                component: () =>
                    import("@/views/AdminLogin.vue"),

                meta: {
                    title: "Sign in"
                }
            }

        ]
    },

    // Protected routes

    {
        path: "/",

        component: () =>
            import("@/layouts/AdminLayout.vue"),

        meta: {
            requiresAuth: true
        },

        children: [

            {
                path: "dashboard",

                name: "dashboard",

                component: () =>
                    import("@/views/DashboardView.vue"),

                meta: {
                    title: "Dashboard"
                }
            },

            {
                path: "settings",

                name: "settings",

                component: () =>
                    import("@/views/SettingsView.vue"),

                meta: {
                    title: "Settings"
                }
            },

            {
                path: "projects/featured/:id",

                name: "projects/featured/:id",

                component: () =>
                    import("@/views/FeaturedProjectsView.vue"),

                meta: {
                    title: "Project details"
                }
            }

        ]
    },

    // Fallback

    {
        path: "/:pathMatch(.*)*",

        redirect: {
            name: "dashboard"
        }
    }

];

const router = createRouter({

    history: createWebHistory(
        import.meta.env.BASE_URL
    ),

    routes,

    scrollBehavior(_to, _from, savedPosition) {

        return savedPosition ?? { top: 0 };

    }

});

// Authentication guard

router.beforeEach(async (to) => {

    const authStore = useAuthStore();

    try {

        await authStore.initialize();

    } catch {

        // App.vue handles unavailable sessions.

        return true;

    }

    if (
        to.meta.requiresAuth &&
        !authStore.isAuthenticated
    ) {

        return {
            name: "login",
            replace: true
        };

    }

    if (
        to.meta.guestOnly &&
        authStore.isAuthenticated
    ) {

        return {
            name: "dashboard",
            replace: true
        };

    }

    return true;

});

router.afterEach((to, _from, failure) => {

    if (failure) return;

    document.title = to.meta.title
        ? `${to.meta.title} | Fynecode Admin`
        : "Fynecode Admin";

});

export default router;