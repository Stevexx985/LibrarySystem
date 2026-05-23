<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapsed ? '64px' : '240px'" class="layout-aside">
      <div class="logo-area">
        <el-icon :size="28" color="#409eff"><Reading /></el-icon>
        <span v-show="!isCollapsed" class="logo-text">图书馆管理</span>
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
