<template>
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
