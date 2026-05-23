import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('../layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '仪表盘', icon: 'Odometer' } },
      { path: 'book', name: 'BookManage', component: () => import('../views/book/BookManage.vue'), meta: { title: '图书管理', icon: 'Reading' } },
      { path: 'reader', name: 'ReaderManage', component: () => import('../views/reader/ReaderManage.vue'), meta: { title: '读者管理', icon: 'User' } },
      { path: 'borrow', name: 'BorrowManage', component: () => import('../views/borrow/BorrowManage.vue'), meta: { title: '借还管理', icon: 'ShoppingCart' } },
      { path: 'compensation', name: 'CompensationManage', component: () => import('../views/compensation/CompensationManage.vue'), meta: { title: '赔偿管理', icon: 'Warning' } }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) { next('/login') }
  else if (to.path === '/login' && token) { next('/') }
  else { next() }
})

export default router
