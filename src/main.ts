
import "./assets/main.css";

import { createApp } from "vue";
import { createPinia } from "pinia";

import Toast from "vue-toastification";

import "vue-toastification/dist/index.css";
import "./assets/toast.css";

import App from "./App.vue";

import router from "./router";

import { apiClient } from "@/api/api-client";

import { useAuthStore } from
    "@/features/auth/auth.store";

import { watch } from "vue";

import { useFeaturedProjectsStore } from
    "@/features/featured/featured.store";

const app = createApp(App);

const pinia = createPinia();

// 1. State management

app.use(pinia);

const authStore = useAuthStore(pinia);

const featuredStore = useFeaturedProjectsStore(pinia);

watch(
    () => authStore.isAuthenticated,
    (isAuthenticated) => {

        if (!isAuthenticated) {

            featuredStore.reset();

        }

    },
    {
        flush: "sync"
    }
);

// 2. Session expiration handling

apiClient.setSessionExpiredHandler(() => {

    authStore.clearSession();

});


// 3. Notifications

app.use(Toast, {

    position: "top-center",

    timeout: 3000,

    hideProgressBar: false,

    transition: "Vue-Toastification__fade",

    maxToasts: 4,

    newestOnTop: true,

    pauseOnFocusLoss: true,

    pauseOnHover: true

});


// 4. Routing

app.use(router);


// 5. Mount application

app.mount("#app");
