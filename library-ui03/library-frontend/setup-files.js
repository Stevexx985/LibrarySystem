import fs from 'fs'
import path from 'path'

const files = {}

// ===================== 1. main.js =====================
files['src/main.js'] = `import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import './styles/global.css'

const app = createApp(App)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(ElementPlus, { locale: zhCn })
app.use(createPinia())
app.use(router)
app.mount('#app')
`

// ===================== 2. App.vue =====================
files['src/App.vue'] = `<template>
  <router-view />
</template>

<script setup>
import { onMounted } from 'vue'
import { useUserStore } from './store/user'
const userStore = useUserStore()
onMounted(() => { userStore.initFromStorage() })
</script>

<style>
html, body, #app { margin: 0; padding: 0; height: 100%; font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
</style>
`

// ===================== 3. router/index.js =====================
files['src/router/index.js'] = `import { createRouter, createWebHistory } from 'vue-router'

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
`

// ===================== 4. store/user.js =====================
files['src/store/user.js'] = `import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const userInfo = ref({ id: null, username: '', role: '', nickname: '' })
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value.role === 'ADMIN')

  function login(username, password) {
    token.value = 'mock-token'
    userInfo.value = { id: 1, username, role: 'ADMIN', nickname: '管理员' }
    localStorage.setItem('token', 'mock-token')
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
    return Promise.resolve({ data: { token: 'mock-token', user: userInfo.value } })
  }

  function logout() {
    token.value = ''; userInfo.value = { id: null, username: '', role: '', nickname: '' }
    localStorage.removeItem('token'); localStorage.removeItem('userInfo')
  }

  function initFromStorage() {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('userInfo')
    if (savedToken) { token.value = savedToken; try { userInfo.value = JSON.parse(savedUser) } catch {} }
  }

  return { token, userInfo, isLoggedIn, isAdmin, login, logout, initFromStorage }
})
`

// ===================== 5. api/request.js =====================
files['src/api/request.js'] = `import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const request = axios.create({ baseURL: '/api', timeout: 15000, headers: { 'Content-Type': 'application/json' } })

request.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = \`Bearer \${token}\`
  return config
}, error => Promise.reject(error))

request.interceptors.response.use(response => response.data, error => {
  if (error.response) {
    const { status, data } = error.response
    if (status === 401) { localStorage.removeItem('token'); localStorage.removeItem('userInfo'); router.push('/login'); ElMessage.error('登录已过期') }
    else if (status === 403) { ElMessage.error('权限不足') }
    else { ElMessage.error(data?.message || '请求失败') }
  } else { ElMessage.error('网络错误') }
  return Promise.reject(error)
})

export default request
`

// ===================== 6. api/user.js =====================
files['src/api/user.js'] = `import request from './request'
export function loginAPI(data) { return request.post('/users/login', data) }
`

// ===================== 7. api/book.js =====================
files['src/api/book.js'] = `import request from './request'
export function getBookList(params) { return request.get('/books', { params }) }
export function searchBooks(params) { return request.get('/books/search', { params }) }
export function addBook(data) { return request.post('/books', data) }
export function updateBook(data) { return request.put('/books', data) }
export function deleteBook(id) { return request.delete(\`/books/\${id}\`) }
`

// ===================== 8. api/reader.js =====================
files['src/api/reader.js'] = `import request from './request'
export function getReaderList(params) { return request.get('/readers', { params }) }
export function addReader(data) { return request.post('/readers', data) }
export function updateReader(data) { return request.put('/readers', data) }
export function deleteReader(id) { return request.delete(\`/readers/\${id}\`) }
`

// ===================== 9. api/borrow.js =====================
files['src/api/borrow.js'] = `import request from './request'
export function getBorrowRecords(params) { return request.get('/borrow-records', { params }) }
export function borrowBook(data) { return request.post('/borrow-records/borrow', data) }
export function returnBook(borrowId) { return request.post(\`/borrow-records/return/\${borrowId}\`) }
export function renewBook(borrowId) { return request.post(\`/borrow-records/renew/\${borrowId}\`) }
export function markLost(borrowId) { return request.post(\`/borrow-records/lost/\${borrowId}\`) }
export function markDamage(borrowId) { return request.post(\`/borrow-records/damage/\${borrowId}\`) }
`

// ===================== 10. api/compensation.js =====================
files['src/api/compensation.js'] = `import request from './request'
export function getCompensationList(params) { return request.get('/compensations', { params }) }
export function generateCompensation(data) { return request.post('/compensations/generate', data) }
export function payCompensation(id) { return request.put(\`/compensations/pay/\${id}\`) }
`

// ===================== 11. styles/global.css =====================
files['src/styles/global.css'] = `* { margin: 0; padding: 0; box-sizing: border-box; }
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: #c0c4cc; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #909399; }
.page-container { background: #fff; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); padding: 24px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #f0f2f5; }
.page-title { font-size: 20px; font-weight: 600; color: #1d2129; display: flex; align-items: center; gap: 8px; }
.page-title-icon { color: #409eff; }
.search-area { background: #fafbfc; border: 1px solid #e8eaed; border-radius: 10px; padding: 20px; margin-bottom: 20px; }
.search-area .el-form-item { margin-bottom: 0; }
.table-actions { display: flex; gap: 8px; }
.status-tag { font-weight: 500; }
.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }
`

// ===================== 12. layout/MainLayout.vue =====================
files['src/layout/MainLayout.vue'] = `<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapsed ? '64px' : '240px'" class="layout-aside">
      <div class="logo-area">
        <el-icon :size="28" color="#409eff"><Reading /></el-icon>
        <span v-show="!isCollapsed" class="logo-text">📚 图书馆管理</span>
      </div>
      <el-menu :default-active="route.path" :collapse="isCollapsed" :collapse-transition="false" router class="sidebar-menu"
        background-color="#001529" text-color="rgba(255,255,255,0.65)" active-text-color="#fff">
        <el-menu-item index="/dashboard"><el-icon><Odometer /></el-icon><template #title>仪表盘</template></el-menu-item>
        <el-menu-item index="/book"><el-icon><Reading /></el-icon><template #title>图书管理</template></el-menu-item>
        <el-menu-item index="/reader"><el-icon><User /></el-icon><template #title>读者管理</template></el-menu-item>
        <el-menu-item index="/borrow"><el-icon><ShoppingCart /></el-icon><template #title>借还管理</template></el-menu-item>
        <el-menu-item index="/compensation"><el-icon><Warning /></el-icon><template #title>赔偿管理</template></el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" :size="20" @click="isCollapsed = !isCollapsed">
            <Fold v-if="!isCollapsed" /><Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <span class="user-dropdown">
              <el-avatar :size="32" icon="UserFilled" class="user-avatar" />
              <span class="username">{{ userStore.userInfo.nickname || userStore.userInfo.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile"><el-icon><User /></el-icon> 个人信息</el-dropdown-item>
                <el-dropdown-item divided command="logout"><el-icon><SwitchButton /></el-icon> 退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="layout-main"><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { ElMessageBox } from 'element-plus'
const route = useRoute(); const router = useRouter(); const userStore = useUserStore()
const isCollapsed = ref(false)
function handleCommand(command) {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
      .then(() => { userStore.logout(); router.push('/login') }).catch(() => {})
  }
}
</script>

<style scoped>
.layout-container { height: 100vh; background: #f0f2f5; }
.layout-aside { background: #001529; overflow: hidden; transition: width 0.3s ease; display: flex; flex-direction: column; }
.logo-area { height: 64px; display: flex; align-items: center; gap: 10px; padding: 0 20px; background: rgba(255,255,255,0.05); border-bottom: 1px solid rgba(255,255,255,0.08); }
.logo-text { color: #fff; font-size: 18px; font-weight: 600; white-space: nowrap; }
.sidebar-menu { flex: 1; border-right: none; }
.layout-header { background: #fff; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #e4e7ed; padding: 0 24px; height: 64px; }
.header-left { display: flex; align-items: center; gap: 16px; }
.collapse-btn { cursor: pointer; color: #606266; }
.collapse-btn:hover { color: #409eff; }
.header-right { display: flex; align-items: center; }
.user-dropdown { display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 4px 12px; border-radius: 6px; }
.user-dropdown:hover { background: #f5f7fa; }
.user-avatar { background: #409eff; }
.username { font-size: 14px; color: #303133; font-weight: 500; }
.layout-main { background: #f0f2f5; padding: 20px; overflow-y: auto; }
</style>
`

// ===================== 13. views/Login.vue =====================
files['src/views/Login.vue'] = `<template>
  <div class="login-container">
    <div class="login-bg"><div class="bg-circle circle-1"></div><div class="bg-circle circle-2"></div><div class="bg-circle circle-3"></div></div>
    <div class="login-card">
      <div class="login-header">
        <el-icon :size="40" color="#409eff"><Reading /></el-icon>
        <h1 class="login-title">图书馆管理系统</h1>
        <p class="login-subtitle">Library Management System</p>
      </div>
      <el-form ref="formRef" :model="loginForm" :rules="rules" class="login-form" @keyup.enter="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="loginForm.username" placeholder="请输入用户名" :prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" :prefix-icon="Lock" show-password size="large" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="large" class="login-btn" :loading="loading" @click="handleLogin">{{ loading ? '登录中...' : '登 录' }}</el-button>
        </el-form-item>
      </el-form>
      <div class="login-footer"><span>还没有账号？</span><el-link type="primary" :underline="false">联系管理员</el-link></div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'

const router = useRouter(); const userStore = useUserStore()
const formRef = ref(null); const loading = ref(false)
const loginForm = reactive({ username: 'admin', password: '123456' })
const rules = { username: [{ required: true, message: '请输入用户名', trigger: 'blur' }], password: [{ required: true, message: '请输入密码', trigger: 'blur' }] }

async function handleLogin() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      localStorage.setItem('token', 'mock-token')
      localStorage.setItem('userInfo', JSON.stringify({ id: 1, username: loginForm.username, role: 'ADMIN', nickname: '管理员' }))
      userStore.initFromStorage()
      ElMessage.success('登录成功！')
      router.push('/')
    } catch { ElMessage.error('登录失败') }
    finally { loading.value = false }
  })
}
</script>

<style scoped>
.login-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); position: relative; overflow: hidden; }
.login-bg { position: absolute; width: 100%; height: 100%; top: 0; left: 0; }
.bg-circle { position: absolute; border-radius: 50%; opacity: 0.15; background: #fff; }
.circle-1 { width: 600px; height: 600px; top: -200px; right: -100px; }
.circle-2 { width: 400px; height: 400px; bottom: -100px; left: -100px; }
.circle-3 { width: 300px; height: 300px; bottom: 100px; right: 200px; }
.login-card { width: 420px; background: rgba(255,255,255,0.95); backdrop-filter: blur(20px); border-radius: 20px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); position: relative; z-index: 1; animation: cardIn 0.6s ease-out; }
@keyframes cardIn { from { opacity: 0; transform: translateY(30px) scale(0.95); } to { opacity: 1; transform: translateY(0) scale(1); } }
.login-header { text-align: center; margin-bottom: 32px; }
.login-title { font-size: 26px; font-weight: 700; color: #1d2129; margin: 0 0 6px; }
.login-subtitle { font-size: 14px; color: #86909c; letter-spacing: 2px; }
.login-form { margin-bottom: 16px; }
.login-form :deep(.el-input__wrapper) { border-radius: 10px; padding: 4px 16px; background: #f5f7fa; box-shadow: none !important; border: 1px solid transparent; }
.login-form :deep(.el-input__wrapper:hover) { border-color: #c0c4cc; background: #fff; }
.login-form :deep(.el-input__wrapper.is-focus) { border-color: #409eff; background: #fff; box-shadow: 0 0 0 2px rgba(64,158,255,0.15) !important; }
.login-btn { width: 100%; height: 48px; font-size: 16px; font-weight: 600; border-radius: 10px; background: linear-gradient(135deg, #409eff, #337ecc); border: none; letter-spacing: 4px; }
.login-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(64,158,255,0.4); }
.login-footer { text-align: center; font-size: 14px; color: #86909c; }
</style>
`

// ===================== 14. views/Dashboard.vue =====================
files['src/views/Dashboard.vue'] = `<template>
  <div class="dashboard">
    <div class="welcome-banner">
      <div class="welcome-text">
        <h1>👋 欢迎回来，{{ userStore.userInfo.nickname || userStore.userInfo.username }}</h1>
        <p>今天也是充满书香的一天～</p>
      </div>
      <div class="welcome-date"><el-icon :size="24"><Calendar /></el-icon><span>{{ currentDate }}</span></div>
    </div>
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="12" :sm="12" :md="6" v-for="card in statCards" :key="card.label">
        <div class="stat-card" :style="{ background: card.bg }">
          <el-icon :size="32" :color="card.color"><component :is="card.icon" /></el-icon>
          <div class="stat-value" :style="{ color: card.color }">{{ card.value }}</div>
          <div class="stat-label">{{ card.label }}</div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '../store/user'
import { Calendar } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const userStore = useUserStore()
const currentDate = ref(dayjs().format('YYYY年MM月DD日 dddd'))
const statCards = [
  { label: '图书总量', value: 1280, icon: 'Reading', color: '#409eff', bg: 'linear-gradient(135deg, #ecf5ff, #d9ecff)' },
  { label: '读者总数', value: 356, icon: 'User', color: '#67c23a', bg: 'linear-gradient(135deg, #f0f9eb, #e1f3d8)' },
  { label: '借出图书', value: 158, icon: 'ShoppingCart', color: '#e6a23c', bg: 'linear-gradient(135deg, #fdf6ec, #faecd8)' },
  { label: '待还图书', value: 23, icon: 'Warning', color: '#f56c6c', bg: 'linear-gradient(135deg, #fef0f0, #fde2e2)' }
]
</script>

<style scoped>
.dashboard { animation: fadeSlide 0.4s ease; }
@keyframes fadeSlide { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.welcome-banner { background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 16px; padding: 28px 32px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; color: #fff; box-shadow: 0 8px 32px rgba(102,126,234,0.3); }
.welcome-text h1 { font-size: 22px; font-weight: 600; margin: 0 0 6px; }
.welcome-text p { margin: 0; font-size: 14px; opacity: 0.85; }
.welcome-date { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.15); padding: 8px 16px; border-radius: 8px; }
.stat-card { display: flex; flex-direction: column; align-items: center; padding: 24px 16px; border-radius: 14px; transition: all 0.3s; cursor: pointer; }
.stat-card:hover { transform: translateY(-6px); box-shadow: 0 12px 28px rgba(0,0,0,0.1); }
.stat-value { font-size: 34px; font-weight: 700; }
</style>
`

// ===================== 15. views/book/BookManage.vue =====================
files['src/views/book/BookManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><Reading /></el-icon>图书管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加图书</el-button>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-form-item label="书名"><el-input v-model="searchForm.bookName" placeholder="请输入书名" clearable /></el-form-item>
        <el-form-item label="作者"><el-input v-model="searchForm.author" placeholder="请输入作者" clearable /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="选择分类" clearable style="width:140px;">
            <el-option label="计算机科学" value="计算机科学" /><el-option label="文学" value="文学" />
            <el-option label="历史" value="历史" /><el-option label="哲学" value="哲学" /><el-option label="自然科学" value="自然科学" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" icon="Search" @click="handleSearch">查询</el-button><el-button icon="Refresh" @click="resetSearch">重置</el-button></el-form-item>
      </el-form>
    </div>
    <el-table :data="bookList" stripe border v-loading="loading" max-height="480">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="id" label="编号" width="80" align="center" />
      <el-table-column prop="bookName" label="书名" min-width="160" show-overflow-tooltip />
      <el-table-column prop="author" label="作者" width="140" />
      <el-table-column prop="category" label="分类" width="120" align="center">
        <template #default="{ row }"><el-tag :type="tagType(row.category)" size="small">{{ row.category }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="80" align="center" />
      <el-table-column prop="keywords" label="关键词" width="140" show-overflow-tooltip />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{ row }">
          <el-button type="primary" link icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button type="danger" link icon="Delete" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap">
      <el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50,100]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" />
    </div>
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑图书' : '添加图书'" width="600px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="书名" prop="bookName"><el-input v-model="formData.bookName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="作者" prop="author"><el-input v-model="formData.author" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="分类" prop="category"><el-select v-model="formData.category" placeholder="选择分类" style="width:100%"><el-option label="计算机科学" value="计算机科学" /><el-option label="文学" value="文学" /><el-option label="历史" value="历史" /><el-option label="哲学" value="哲学" /><el-option label="自然科学" value="自然科学" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="库存" prop="stock"><el-input-number v-model="formData.stock" :min="0" :max="999" style="width:100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="关键词"><el-input v-model="formData.keywords" placeholder="多个关键词用逗号分隔" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const bookList = ref([
  { id: 1, bookName: '深入理解计算机系统', author: 'Randal E. Bryant', category: '计算机科学', stock: 5, keywords: '计算机,系统', remark: '经典教材' },
  { id: 2, bookName: '算法导论', author: 'Thomas H. Cormen', category: '计算机科学', stock: 3, keywords: '算法', remark: 'CLRS' },
  { id: 3, bookName: '百年孤独', author: '加西亚·马尔克斯', category: '文学', stock: 8, keywords: '魔幻现实主义', remark: '诺贝尔文学奖' },
])
const pageNum = ref(1); const pageSize = ref(10); const total = ref(3)
const dialogVisible = ref(false); const isEdit = ref(false); const submitLoading = ref(false)
const formRef = ref(null); const editId = ref(null)

const searchForm = reactive({ bookName: '', author: '', category: '' })
const formData = reactive({ bookName: '', author: '', category: '', stock: 1, keywords: '', remark: '' })
const rules = { bookName: [{ required: true, message: '请输入书名', trigger: 'blur' }], author: [{ required: true, message: '请输入作者', trigger: 'blur' }], category: [{ required: true, message: '请选择分类', trigger: 'change' }] }

function tagType(c) { return { '计算机科学':'primary','文学':'success','历史':'warning','哲学':'info','自然科学':'danger' }[c]||'' }
function fetchData() { loading.value = true; setTimeout(() => { loading.value = false }, 300) }
function handleSearch() { fetchData() }
function resetSearch() { searchForm.bookName = ''; searchForm.author = ''; searchForm.category = ''; fetchData() }

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; Object.assign(formData, row) }
  else { isEdit.value = false; editId.value = null; formData.bookName = ''; formData.author = ''; formData.category = ''; formData.stock = 1; formData.keywords = ''; formData.remark = '' }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    setTimeout(() => {
      ElMessage.success(isEdit.value ? '📚 图书更新成功' : '📚 图书添加成功')
      dialogVisible.value = false; submitLoading.value = false; fetchData()
    }, 500)
  })
}

function handleDelete(id) {
  ElMessageBox.confirm('确定要删除吗？', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(() => { bookList.value = bookList.value.filter(b => b.id !== id); ElMessage.success('🗑️ 删除成功') }).catch(() => {})
}

onMounted(() => fetchData())
</script>
`

// ===================== 16. views/reader/ReaderManage.vue =====================
files['src/views/reader/ReaderManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><User /></el-icon>读者管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加读者</el-button>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-form-item label="姓名"><el-input v-model="searchForm.name" placeholder="请输入姓名" clearable /></el-form-item>
        <el-form-item label="性别"><el-select v-model="searchForm.gender" placeholder="选择性别" clearable style="width:120px;"><el-option label="男" value="男" /><el-option label="女" value="女" /></el-select></el-form-item>
        <el-form-item label="读者类型"><el-select v-model="searchForm.readerType" placeholder="选择类型" clearable style="width:140px;"><el-option label="学生" value="学生" /><el-option label="教师" value="教师" /><el-option label="教职工" value="教职工" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" icon="Search" @click="handleSearch">查询</el-button><el-button icon="Refresh" @click="resetSearch">重置</el-button></el-form-item>
      </el-form>
    </div>
    <el-table :data="readerList" stripe border v-loading="loading" max-height="480">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="id" label="编号" width="80" align="center" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="gender" label="性别" width="80" align="center"><template #default="{row}"><el-tag :type="row.gender==='男'?'primary':'success'" size="small">{{row.gender}}</el-tag></template></el-table-column>
      <el-table-column prop="readerType" label="读者类型" width="120" align="center" />
      <el-table-column prop="borrowCount" label="已借数量" width="100" align="center" />
      <el-table-column prop="maxBorrow" label="最大可借" width="100" align="center" />
      <el-table-column prop="borrowDays" label="借书期限(天)" width="120" align="center" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{row}"><el-button type="primary" link icon="Edit" @click="openDialog(row)">编辑</el-button><el-button type="danger" link icon="Delete" @click="handleDelete(row.id)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" /></div>
    <el-dialog v-model="dialogVisible" :title="isEdit?'编辑读者':'添加读者'" width="600px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="姓名" prop="name"><el-input v-model="formData.name" /></el-form-item></el-col><el-col :span="12"><el-form-item label="性别" prop="gender"><el-radio-group v-model="formData.gender"><el-radio label="男">男</el-radio><el-radio label="女">女</el-radio></el-radio-group></el-form-item></el-col></el-row>
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="读者类型" prop="readerType"><el-select v-model="formData.readerType" style="width:100%"><el-option label="学生" value="学生" /><el-option label="教师" value="教师" /><el-option label="教职工" value="教职工" /></el-select></el-form-item></el-col><el-col :span="12"><el-form-item label="借书期限(天)" prop="borrowDays"><el-input-number v-model="formData.borrowDays" :min="1" :max="365" style="width:100%" /></el-form-item></el-col></el-row>
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="最大可借" prop="maxBorrow"><el-input-number v-model="formData.maxBorrow" :min="1" :max="50" style="width:100%" /></el-form-item></el-col><el-col :span="12"><el-form-item label="已借数量" prop="borrowCount"><el-input-number v-model="formData.borrowCount" :min="0" :max="50" style="width:100%" /></el-form-item></el-col></el-row>
        <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const readerList = ref([
  { id: 1, name: '张三', gender: '男', readerType: '学生', borrowCount: 3, maxBorrow: 5, borrowDays: 30, remark: '计算机学院' },
  { id: 2, name: '李四', gender: '女', readerType: '教师', borrowCount: 5, maxBorrow: 10, borrowDays: 60, remark: '数学系' },
])
const pageNum = ref(1); const pageSize = ref(10); const total = ref(2)
const dialogVisible = ref(false); const isEdit = ref(false); const submitLoading = ref(false)
const formRef = ref(null); const editId = ref(null)
const searchForm = reactive({ name: '', gender: '', readerType: '' })
const formData = reactive({ name: '', gender: '男', readerType: '学生', borrowDays: 30, maxBorrow: 5, borrowCount: 0, remark: '' })
const rules = { name: [{ required: true, message: '请输入姓名', trigger: 'blur' }], gender: [{ required: true, message: '请选择性别', trigger: 'change' }], readerType: [{ required: true, message: '请选择读者类型', trigger: 'change' }] }

function fetchData() { loading.value = true; setTimeout(() => { loading.value = false }, 300) }
function handleSearch() { fetchData() }
function resetSearch() { searchForm.name = ''; searchForm.gender = ''; searchForm.readerType = ''; fetchData() }

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; Object.assign(formData, row) }
  else { isEdit.value = false; editId.value = null; formData.name = ''; formData.gender = '男'; formData.readerType = '学生'; formData.borrowDays = 30; formData.maxBorrow = 5; formData.borrowCount = 0; formData.remark = '' }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    setTimeout(() => { ElMessage.success(isEdit.value ? '👤 读者信息更新成功' : '👤 读者添加成功'); dialogVisible.value = false; submitLoading.value = false; fetchData() }, 500)
  })
}

function handleDelete(id) {
  ElMessageBox.confirm('确定要删除吗？', '警告', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    .then(() => { readerList.value = readerList.value.filter(r => r.id !== id); ElMessage.success('🗑️ 删除成功') }).catch(() => {})
}

onMounted(() => fetchData())
</script>
`

// ===================== 17. views/borrow/BorrowManage.vue =====================
files['src/views/borrow/BorrowManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><ShoppingCart /></el-icon>借还管理</span>
      <div style="display:flex;gap:12px;">
        <el-button type="primary" icon="Plus" @click="borrowVisible=true">借书</el-button>
        <el-button type="success" icon="Upload" @click="returnVisible=true">还书</el-button>
        <el-button type="warning" icon="Refresh" @click="renewVisible=true">续借</el-button>
      </div>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-form-item label="书名"><el-input v-model="searchForm.bookName" placeholder="请输入书名" clearable /></el-form-item>
        <el-form-item label="读者姓名"><el-input v-model="searchForm.readerName" placeholder="请输入读者姓名" clearable /></el-form-item>
        <el-form-item label="状态"><el-select v-model="searchForm.status" placeholder="选择状态" clearable style="width:130px;"><el-option label="借出中" value="BORROWED" /><el-option label="已归还" value="RETURNED" /><el-option label="已超期" value="OVERDUE" /><el-option label="已丢失" value="LOST" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" icon="Search">查询</el-button><el-button icon="Refresh">重置</el-button></el-form-item>
      </el-form>
    </div>
    <el-table :data="recordList" stripe border v-loading="loading" max-height="460">
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="id" label="借阅编号" width="90" align="center" />
      <el-table-column prop="bookName" label="书名" min-width="150" />
      <el-table-column prop="readerName" label="读者" width="110" />
      <el-table-column prop="borrowDate" label="借书日期" width="110" />
      <el-table-column prop="dueDate" label="应还日期" width="110" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{row}"><el-tag :type="statusType(row.status)" size="small" effect="dark">{{statusLabel(row.status)}}</el-tag></template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right" align="center">
        <template #default="{row}">
          <el-button v-if="row.status==='BORROWED'||row.status==='OVERDUE'" type="success" link size="small" icon="Upload" @click="handleReturn(row.id)">还书</el-button>
          <el-button v-if="row.status==='BORROWED'" type="warning" link size="small" icon="Refresh" @click="handleRenew(row.id)">续借</el-button>
          <el-button v-if="row.status==='BORROWED'||row.status==='OVERDUE'" type="danger" link size="small" icon="Close" @click="handleLost(row.id)">丢失</el-button>
          <el-button v-if="row.status==='BORROWED'||row.status==='OVERDUE'" type="info" link size="small" icon="Warning" @click="handleDamage(row.id)">损坏</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" /></div>

    <el-dialog v-model="borrowVisible" title="📖 借书" width="500px" :close-on-click-modal="false" destroy-on-close>
      <el-form :model="borrowForm" label-width="100px">
        <el-form-item label="书籍编号"><el-input-number v-model="borrowForm.bookId" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="读者编号"><el-input-number v-model="borrowForm.readerId" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="借书期限(天)"><el-input-number v-model="borrowForm.borrowDays" :min="1" :max="365" style="width:100%" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="borrowForm.remark" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="borrowVisible=false">取消</el-button><el-button type="primary" @click="handleBorrow">确认借书</el-button></template>
    </el-dialog>

    <el-dialog v-model="returnVisible" title="📥 还书" width="400px" :close-on-click-modal="false" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="借阅编号"><el-input-number v-model="returnForm.borrowId" :min="1" style="width:100%" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="returnVisible=false">取消</el-button><el-button type="success" @click="handleReturnSubmit">确认还书</el-button></template>
    </el-dialog>

    <el-dialog v-model="renewVisible" title="🔄 续借" width="400px" :close-on-click-modal="false" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="借阅编号"><el-input-number v-model="renewForm.borrowId" :min="1" style="width:100%" /></el-form-item>
        <el-alert title="续借将延长借书期限30天" type="info" :closable="false" show-icon />
      </el-form>
      <template #footer><el-button @click="renewVisible=false">取消</el-button><el-button type="warning" @click="handleRenewSubmit">确认续借</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const recordList = ref([
  { id: 1, bookName: '深入理解计算机系统', readerName: '张三', borrowDate: '2026-05-01', dueDate: '2026-05-31', status: 'BORROWED' },
  { id: 2, bookName: '算法导论', readerName: '李四', borrowDate: '2026-04-15', dueDate: '2026-05-15', status: 'OVERDUE' },
  { id: 3, bookName: '设计模式', readerName: '王五', borrowDate: '2026-04-20', dueDate: '2026-05-20', status: 'RETURNED' },
])
const pageNum = ref(1); const pageSize = ref(10); const total = ref(3)
const searchForm = reactive({ bookName: '', readerName: '', status: '' })
const borrowVisible = ref(false); const returnVisible = ref(false); const renewVisible = ref(false)
const borrowForm = reactive({ bookId: 1, readerId: 1, borrowDays: 30, remark: '' })
const returnForm = reactive({ borrowId: 1 }); const renewForm = reactive({ borrowId: 1 })

function statusType(s) { return { BORROWED:'warning', RETURNED:'success', OVERDUE:'danger', LOST:'info', DAMAGED:'danger' }[s]||'info' }
function statusLabel(s) { return { BORROWED:'借出中', RETURNED:'已归还', OVERDUE:'已超期', LOST:'已丢失', DAMAGED:'已损坏' }[s]||s }

function handleBorrow() { ElMessage.success('✅ 借书成功'); borrowVisible.value = false }
function handleReturnSubmit() { ElMessage.success('✅ 还书成功'); returnVisible.value = false }
function handleRenewSubmit() { ElMessage.success('✅ 续借成功'); renewVisible.value = false }

function handleReturn(id) { ElMessageBox.confirm('确认还书？','提示',{type:'info'}).then(()=>{ElMessage.success('✅ 还书成功')}).catch(()=>{}) }
function handleRenew(id) { ElMessageBox.confirm('确认续借？','提示',{type:'info'}).then(()=>{ElMessage.success('✅ 续借成功')}).catch(()=>{}) }
function handleLost(id) { ElMessageBox.confirm('标记为丢失后需赔偿，确定吗？','警告',{confirmButtonText:'确认丢失',type:'warning'}).then(()=>{ElMessage.warning('⚠️ 已标记丢失')}).catch(()=>{}) }
function handleDamage(id) { ElMessageBox.confirm('标记为损坏后需赔偿，确定吗？','警告',{confirmButtonText:'确认损坏',type:'warning'}).then(()=>{ElMessage.warning('⚠️ 已标记损坏')}).catch(()=>{}) }
</script>
`

// ===================== 18. views/compensation/CompensationManage.vue =====================
files['src/views/compensation/CompensationManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><Warning /></el-icon>赔偿管理</span>
      <el-button type="danger" icon="Plus" @click="genVisible=true">生成赔偿</el-button>
    </div>
    <el-row :gutter="20" style="margin-bottom:20px;">
      <el-col :span="6" v-for="item in statItems" :key="item.label">
        <div class="stat-card" :style="{background:item.bg}">
          <div class="stat-value" :style="{color:item.color}">{{item.value}}</div>
          <div class="stat-label">{{item.label}}</div>
        </div>
      </el-col>
    </el-row>
    <el-table :data="compList" stripe border v-loading="loading" max-height="460">
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="id" label="赔偿编号" width="90" align="center" />
      <el-table-column prop="borrowId" label="借阅编号" width="90" align="center" />
      <el-table-column prop="compensationType" label="类型" width="120" align="center">
        <template #default="{row}"><el-tag :type="typeTag(row.compensationType)" size="small" effect="dark">{{typeLabel(row.compensationType)}}</el-tag></template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="180" />
      <el-table-column prop="amount" label="金额(元)" width="120" align="center"><template #default="{row}"><span style="color:#f56c6c;font-weight:700;font-size:16px;">¥{{row.amount.toFixed(2)}}</span></template></el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center"><template #default="{row}"><el-tag :type="row.status==='UNPAID'?'danger':'success'" size="small">{{row.status==='UNPAID'?'未支付':'已支付'}}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="140" fixed="right" align="center"><template #default="{row}"><el-button v-if="row.status==='UNPAID'" type="success" icon="Money" size="small" @click="handlePay(row.id)">支付</el-button><span v-else style="color:#67c23a;">✅ 已支付</span></template></el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" /></div>

    <el-dialog v-model="genVisible" title="💰 生成赔偿记录" width="450px" :close-on-click-modal="false" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="借阅编号"><el-input-number v-model="genForm.borrowId" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="赔偿类型"><el-select v-model="genForm.type" style="width:100%"><el-option label="超期赔偿（每天1元）" value="OVERDUE" /><el-option label="丢失赔偿（50元）" value="LOST" /><el-option label="损坏赔偿（20元）" value="DAMAGE" /></el-select></el-form-item>
      </el-form>
      <template #footer><el-button @click="genVisible=false">取消</el-button><el-button type="danger" @click="handleGenerate">确认生成</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const compList = ref([
  { id: 1, borrowId: 2, compensationType: 'OVERDUE', description: '超期 2 天', amount: 2, status: 'UNPAID' },
  { id: 2, borrowId: 5, compensationType: 'LOST', description: '图书丢失', amount: 50, status: 'UNPAID' },
  { id: 3, borrowId: 3, compensationType: 'DAMAGE', description: '图书损坏', amount: 20, status: 'PAID' },
])
const pageNum = ref(1); const pageSize = ref(10); const total = ref(3)
const genVisible = ref(false); const genForm = reactive({ borrowId: 1, type: 'OVERDUE' })

const statItems = [
  { label: '待支付赔偿', value: 5, color: '#f56c6c', bg: 'linear-gradient(135deg,#fef0f0,#fde2e2)' },
  { label: '已支付赔偿', value: 12, color: '#67c23a', bg: 'linear-gradient(135deg,#f0f9eb,#e1f3d8)' },
  { label: '总赔偿金额', value: '¥386', color: '#e6a23c', bg: 'linear-gradient(135deg,#fdf6ec,#faecd8)' },
  { label: '本月新增', value: 3, color: '#409eff', bg: 'linear-gradient(135deg,#ecf5ff,#d9ecff)' }
]

function typeTag(t) { return { OVERDUE:'warning', LOST:'danger', DAMAGE:'info' }[t]||'' }
function typeLabel(t) { return { OVERDUE:'⏰ 超期赔偿', LOST:'📕 丢失赔偿', DAMAGE:'📗 损坏赔偿' }[t]||t }

function handleGenerate() { ElMessage.success('💰 赔偿记录已生成'); genVisible.value = false }
function handlePay(id) { ElMessageBox.confirm('确认收到赔偿款项了吗？','确认支付',{confirmButtonText:'确认支付',type:'success'}).then(()=>{ElMessage.success('✅ 支付成功')}).catch(()=>{}) }
</script>
`

// ===================== 写入所有文件 =====================
let successCount = 0
let failCount = 0

for (const [filePath, content] of Object.entries(files)) {
  try {
    const fullPath = path.resolve(filePath)
    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(fullPath, content, 'utf-8')
    console.log(`✅ 已创建: ${filePath}`)
    successCount++
  } catch (err) {
    console.error(`❌ 创建失败: ${filePath} - ${err.message}`)
    failCount++
  }
}

console.log(`\n📊 总计: ${successCount} 个文件创建成功, ${failCount} 个失败`)
