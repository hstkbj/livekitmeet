import { createRouter, createWebHistory } from "vue-router";

const routes = [
    {
        path:'/',
        component: ()=>import('@/components/pages/JoinRoom.vue')
    },
    {
        path:'/room/:roomName',
        name: 'Room',
        component: ()=>import('@/components/pages/room.vue')
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
      if (to.hash) {
        return { el: to.hash, behavior: 'smooth', top: 0 };
      } else {
        return { top: 0 };
      }
    }
});

export default router;