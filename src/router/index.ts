import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    }
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Lucas Pivovar | Desenvolvedor Full Stack' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { title: 'Sobre | Lucas Pivovar' },
    },
    {
      path: '/projetos',
      name: 'projects',
      component: () => import('../views/ProjectsView.vue'),
      meta: { title: 'Projetos | Lucas Pivovar' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('../views/ContactView.vue'),
      meta: { title: 'Contato | Lucas Pivovar' },
    },
    {
      path: '/about',
      redirect: '/sobre',
    },
  ],
})

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
