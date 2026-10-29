import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Display from '../views/Display.vue'
import AdminLogin from '../views/AdminLogin.vue'
import AdminDashboard from '../views/AdminDashboard.vue'

const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/display', name: 'Display', component: Display },
  { path: '/admin/login', name: 'AdminLogin', component: AdminLogin },
  { 
    path: '/admin/dashboard', 
    name: 'AdminDashboard', 
    component: AdminDashboard,
    meta: { requiresAuth: true } // <-- Beri tanda halaman ini butuh login
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Satpam router: Cek apakah user sudah login atau belum
router.beforeEach((to, from, next) => {
  const isLoggedIn = localStorage.getItem('isAdminLoggedIn') === 'true'
  
  if (to.meta.requiresAuth && !isLoggedIn) {
    // Kalau mau buka dashboard tapi belum login, lempar ke halaman login
    next('/admin/login')
  } else {
    next()
  }
})

export default router