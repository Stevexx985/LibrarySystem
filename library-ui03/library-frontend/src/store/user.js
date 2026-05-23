import { defineStore } from 'pinia'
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
