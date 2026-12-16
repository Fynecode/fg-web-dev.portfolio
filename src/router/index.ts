import {
    createRouter,
    createWebHistory
} from "vue-router";

import type { RouteRecordRaw } from "vue-router";

import { useAuthStore } from
    "@/features/auth/auth.store";


const routes: RouteRecordRaw[] = [

    {
        path: "/",
        name: "login",
        component: () => import("../views/AdminLogin.vue"),
        meta: {
            guestOnly: true
        }
    },

    {
        path: "/dashboard",
        name: "dashboard",
        component: () => import("../views/DahsboardView.vue"),
        meta: {
            requiresAuth: true
        }
    },

    {
        path: "/settings",
        name: "settings",
        component: () => import("../views/SettingsView.vue"),
        meta: {
            requiresAuth: true
        }
    },

    {
        path: "/projects/featured/:id",
        name: "projects/featured/:id",
        component: () => import("../views/FeaturedProjectsView.vue"),
        meta: {
            requiresAuth: true
        }
    },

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

    routes

});


// Authentication guard

router.beforeEach(async (to) => {

    const authStore = useAuthStore();


    try {

        await authStore.initialize();

    } catch {

        // App.vue will handle unavailable sessions.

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


export default router;