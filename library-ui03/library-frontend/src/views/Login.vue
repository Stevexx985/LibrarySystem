<template>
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
