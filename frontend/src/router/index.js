import { createRouter, createWebHistory } from "vue-router";

const routes = [
    {
        path: "/login",
        name: "login",
        component: () => import("@/modules/auth/views/Login.vue"),
    },
    {
        path: "/",
        redirect: "/chat",
        component: () => import("@/layouts/Main.vue"),
        //meta: {
        //    middleware: "auth",
        //},
        children: [
            {
                path: "/chat",
                name: "chat",
                component: () => import("@/modules/chat/views/Chat.vue"),
                meta: {
                    pageTitle: "Chat",
                    //breadcrumbs: ["Chat"],
                },
            },
        ],
    },
    {
        path: "/:pathMatch(.*)*",
        redirect: "/404",
    },
];

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(to) {
        // If the route has a hash, scroll to the section with the specified ID; otherwise, scroll to the top of the page.
        if (to.hash) {
            return {
                el: to.hash,
                top: 80,
                behavior: "smooth",
            };
        } else {
            return {
                top: 0,
                left: 0,
                behavior: "smooth",
            };
        }
    },
});

router.beforeEach((to, from, next) => {
    next();
});

export default router;
