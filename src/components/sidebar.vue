
<script setup lang="ts">

import { RouterLink, useRoute } from "vue-router";

import { ref, watch } from "vue";

import {
    LayoutDashboard,
    Settings,
    LogOut
} from "lucide-vue-next";

import { useLogout } from "@/composables/use-logout";


const route = useRoute();

const { logout, authStore } = useLogout();

const isOpen = ref(false);


const menuItems = [

    {
        icon: LayoutDashboard,
        label: "Dashboard",
        to: "/dashboard"
    },

    {
        icon: Settings,
        label: "Settings",
        to: "/settings"
    }

];


function isActive(path: string): boolean {

    if (path === "/dashboard") {

        return (
            route.path === path ||
            route.path.startsWith("/projects/")
        );

    }

    return route.path === path;

}


watch(
    () => route.path,
    () => {
        isOpen.value = false;
    }
);

</script>


<template>

    <!-- Desktop navigation -->

    <nav class="desktop-nav z-30">

        <div class="brand">Fynecode</div>

        <ul class="desktop-nav-list">

            <li
                v-for="item in menuItems"
                :key="item.label"
            >

                <RouterLink
                    :to="item.to"
                    :class="
                        isActive(item.to)
                            ? 'active-nav'
                            : 'inactive-nav'
                    "
                    class="item-label"
                >

                    <component
                        :is="item.icon"
                        class="icons"
                    />

                    {{ item.label }}

                </RouterLink>

            </li>

        </ul>

        <button
            class="logout-btn"
            type="button"
            :disabled="authStore.isLoggingOut"
            @click="logout"
        >

            <LogOut class="icons" />

            {{
                authStore.isLoggingOut
                    ? "Logging out..."
                    : "Logout"
            }}

        </button>

    </nav>


    <!-- Mobile navigation -->

    <nav
        class="mobile-nav"
        :class="isOpen ? 'open' : 'closed'"
    >

        <div class="mobile-brand-fixed">

            Fynecode

        </div>

        <button
            type="button"
            class="burger-menu"
            aria-label="Toggle navigation"
            :aria-expanded="isOpen"
            @click="isOpen = !isOpen"
        >

            <span></span>
            <span></span>
            <span></span>

        </button>

        <Transition name="drop">

            <ul v-show="isOpen" class="mobile-menu">

                <li
                    v-for="item in menuItems"
                    :key="item.label"
                >

                    <RouterLink
                        :to="item.to"
                        :class="
                            isActive(item.to)
                                ? 'active-nav'
                                : 'inactive-nav'
                        "
                        @click="isOpen = false"
                    >

                        {{ item.label }}

                    </RouterLink>

                </li>

                <li>

                    <button
                        class="logout-btn mobile-logout"
                        type="button"
                        :disabled="authStore.isLoggingOut"
                        @click="logout"
                    >

                        {{
                            authStore.isLoggingOut
                                ? "Logging out..."
                                : "Logout"
                        }}

                    </button>

                </li>

            </ul>

        </Transition>

    </nav>

</template>

<style scoped>
    .desktop-nav{
      background-color: var(--off-color);
      border-right: 1px solid #000146;
      color: white;
      padding: 10px;
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .desktop-nav .desktop-nav-list{
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      margin: auto 0;
    }

    .icons{
      width: 20px;
      height: auto;
    }

    .item-label{
      display: flex;
      flex-direction: row;
      gap: 1rem;
    }

    .brand{
      font-family: var(--header-font);
      font-size: 1rem;
      letter-spacing: 0.08em;
      color: white;
      padding: 0.5rem 0.25rem;
      text-transform: uppercase;
      font-weight: 600;
    }

    .logout-btn{
      margin-top: auto;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      width: 100%;
      padding: 0.75rem 0.5rem;
      border: 0;
      background-color: transparent;
      color: white;
      font-family: var(--paragraph-font);
      font-weight: bold;
      cursor: pointer;
      border-radius: 6px;
    }

    .logout-btn:hover{
      background-color: rgba(255, 255, 255, 0.08);
    }

    .desktop-nav .desktop-nav-list li{
      font-size: 1rem;
      font-family: var(--paragraph-font);
      font-weight: bold;
    }

    .desktop-nav .desktop-nav-list li a{
      color: white;
      text-decoration: none;
    }

    .desktop-nav .desktop-nav-list li .active-nav{
      background-color: rgba(255, 255, 255, 0.08);
      border-left: 3px solid var(--secondary);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .desktop-nav .desktop-nav-list li .active-nav .icons{
      color: var(--secondary);
    }

    .mobile-nav .desktop-nav-list li .active-nav::after{
      content: '';
      position: relative;
      top: 0;
      left: 0;
      display: block;
      width: 0;
      height: 1px;
      background-color: white;
      margin-top: 5px;
      animation: underline 0.6s forwards;
    }

    li>span{
      cursor: pointer;
    }

    @keyframes underline {
      0% {
        width: 0;
      }
      100% {
        width: 100%;
      }
    }

    .mobile-nav .desktop-nav-list li .inactive-nav::after {
      content: '';
      position: relative;
      top: 0;
      left: 0;
      display: block;
      height: 1px;
      background-color: white;
      margin-top: 5px;
      animation: underline-reverse 0.6s forwards;
    }

    @keyframes underline-reverse {
      0% {
        width: 100%;
      }
      100% {
        width: 0;
      }
    }

    .desktop-nav .dropdown {
      display: flex;
      flex-direction: column;
      border-radius: 0.5rem;
    }

    .desktop-nav .dropdown li {
      font-size: 0.9rem;
    }

    .desktop-nav .dropdown a {
      color: white;
      text-decoration: none;
      padding: 0.25rem 0.5rem;
      display: block;
      border-radius: 4px;
    }

    .desktop-nav .dropdown a:hover {
      background-color: #444;
    }

    .dropdown-fade-enter-active,
    .dropdown-fade-leave-active {
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .dropdown-fade-enter-from,
    .dropdown-fade-leave-to {
      opacity: 0;
      transform: translateY(-10px);
      max-height: 0;
    }

    .dropdown-fade-enter-to,
    .dropdown-fade-leave-from {
      opacity: 1;
      transform: translateY(0);
      max-height: 200px;
    }

    .logo{
      display: flex;
      flex-direction: row;
      justify-content: center;
      align-items: center;
      height: fit-content;
      gap: 10px;
    }

    .logo-name {
      font-size: 10px;
      color: var(--secondary);
      font-weight: 600;
      letter-spacing: 1px;
      font-family: var(--header-font);
      max-width: 90px;
    }

    img {
      width: 40px;
      height: fit-content;
    }

/* Mobile nav */
  .mobile-nav{
    width: 100%;
    max-height: 6%;
    min-height: 6%;
    padding: 0.5rem;
    display: flex;
    position: fixed;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    top: 0;
    left: 0;
    z-index: 1000;
    background-color: var(--off-color);
    box-sizing: border-box;
    transition: max-height 0.25s ease-out;
  }

  .mobile-nav.open{
    max-height: 100vh;
    transition: max-height 0.25s ease-out;
  }

  .burger-menu{
    position: fixed;
    top: 0.5rem;
    right: 0.5rem;
    width: 32px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 4px;
    background-color: transparent;
    border: 0;
  }

  .burger-menu span{
    width: 100%;
    height: 2px;
    background-color: white;
  }

  .mobile-nav ul{
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 1.5rem;
    padding: 0;
    margin: 0;
    margin-top: 2rem;
    list-style: none;
    font-size: 20px;
    font-family: var(--paragraph-font);
    color: white;
  }

  .mobile-brand-fixed{
    position: fixed;
    top: 0.55rem;
    left: 0.75rem;
    font-family: var(--header-font);
    font-size: 0.95rem;
    letter-spacing: 0.08em;
    color: white;
    font-weight: 600;
    text-transform: uppercase;
    z-index: 1001;
  }

  .mobile-nav ul li a{
    color: white;
    text-decoration: none;
  }

  .mobile-nav ul li .active-nav{
    background-color: rgba(255, 255, 255, 0.08);
    border-radius: 6px;
    padding: 0.25rem 0.5rem;
  }

  .mobile-logout{
    border: 0;
  }

  .mobile-dropdown-toggle {
    cursor: pointer;
    display: block;
    padding: 0.5rem;
    color: white;
  }

  .mobile-dropdown {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding-left: 1rem;
  }

  .mobile-dropdown a{
    font-size: 17px;
  }

  .drop-enter-active,
  .drop-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
    overflow: hidden;
  }

  .drop-enter-from,
  .drop-leave-to {
    opacity: 0;
    transform: translateY(-8px);
  }

  .drop-enter-to,
  .drop-leave-from {
    opacity: 1;
    transform: translateY(0);
  }

  @media screen and (max-width:780px) {
    .desktop-nav{
      display: none;
    }
  }

  @media screen and (min-width:780px) {
    .mobile-nav{
      display: none;
    }
  }
</style>
