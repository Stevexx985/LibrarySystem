<template>
  <el-container style="height:100vh">

    <!-- 顶部 -->
    <el-header class="header">
      <div class="title">📚 图书馆管理系统</div>

      <div v-if="user">
        {{ user.username }}（{{ user.role }}）
      </div>
    </el-header>

    <el-container>

      <!-- 左侧菜单 -->
      <el-aside width="220px" class="aside">

        <el-menu
            default-active="1"
            @select="handleMenu"
        >
          <el-menu-item index="1">
            📖 图书管理
          </el-menu-item>

          <el-menu-item index="2">
            📋 借阅记录
          </el-menu-item>

        </el-menu>

      </el-aside>

      <!-- 主区域 -->
      <el-main>

        <!-- 登录页面 -->
        <div v-if="!user" class="login-box">

          <el-card style="width:350px">

            <h2 style="text-align:center">用户登录</h2>

            <el-input
                v-model="loginForm.username"
                placeholder="用户名"
                style="margin-bottom:15px"
            />

            <el-input
                v-model="loginForm.password"
                placeholder="密码"
                show-password
                style="margin-bottom:15px"
            />

            <el-button
                type="primary"
                style="width:100%"
                @click="login"
            >
              登录
            </el-button>

          </el-card>

        </div>

        <!-- 图书页面 -->
        <div v-if="user && page==='book'">

          <!-- 搜索 -->
          <el-card style="margin-bottom:20px">

            <el-row :gutter="10">

              <el-col :span="6">
                <el-input
                    v-model="search.bookName"
                    placeholder="书名"
                />
              </el-col>

              <el-col :span="6">
                <el-input
                    v-model="search.author"
                    placeholder="作者"
                />
              </el-col>

              <el-col :span="6">
                <el-input
                    v-model="search.category"
                    placeholder="分类"
                />
              </el-col>

              <el-col :span="6">
                <el-button type="primary" @click="searchBook">
                  搜索
                </el-button>

                <el-button @click="loadBooks">
                  重置
                </el-button>
              </el-col>

            </el-row>

          </el-card>

          <!-- 图书表格 -->
          <el-card>

            <el-table :data="books" border>

              <el-table-column prop="id" label="ID" width="80"/>

              <el-table-column prop="bookName" label="书名"/>

              <el-table-column prop="author" label="作者"/>

              <el-table-column prop="category" label="分类"/>

              <el-table-column prop="stock" label="库存" width="100"/>

              <el-table-column label="操作" width="250">

                <template #default="scope">

                  <el-button
                      type="primary"
                      size="small"
                      @click="borrow(scope.row.id)"
                  >
                    借书
                  </el-button>

                  <el-button
                      type="success"
                      size="small"
                      @click="returnBook(scope.row.id)"
                  >
                    还书
                  </el-button>

                  <el-button
                      type="danger"
                      size="small"
                      @click="deleteBook(scope.row.id)"
                  >
                    删除
                  </el-button>

                </template>

              </el-table-column>

            </el-table>

          </el-card>

        </div>

        <!-- 借阅记录 -->
        <div v-if="user && page==='record'">

          <el-card>

            <el-table :data="records" border>

              <el-table-column prop="id" label="ID" width="80"/>

              <el-table-column prop="readerId" label="读者ID"/>

              <el-table-column prop="bookId" label="图书ID"/>

              <el-table-column prop="borrowDate" label="借书日期"/>

              <el-table-column prop="returnDate" label="归还日期"/>

              <el-table-column prop="status" label="状态"/>

            </el-table>

          </el-card>

        </div>

      </el-main>

    </el-container>

  </el-container>
</template>

<script setup>

import {ref, onMounted} from "vue";
import axios from "axios";
import {ElMessage} from "element-plus";

const baseUrl = "http://localhost:8080"

const user = ref(null)

const page = ref("book")

// =======================
// 登录
// =======================

const loginForm = ref({
  username: '',
  password: ''
})

const login = async () => {

  const res = await axios.post(
      baseUrl + "/user/login",
      loginForm.value
  )

  if (res.data) {

    user.value = res.data

    ElMessage.success("登录成功")

    loadBooks()

  } else {

    ElMessage.error("用户名或密码错误")
  }
}

// =======================
// 图书
// =======================

const books = ref([])

const loadBooks = async () => {

  const res = await axios.get(baseUrl + "/book/all")

  books.value = res.data
}

const deleteBook = async (id) => {

  const res = await axios.delete(baseUrl + "/book/delete/" + id)

  ElMessage.success(res.data)

  loadBooks()
}

const borrow = async (id) => {

  const res = await axios.post(baseUrl + "/book/borrow/" + id)

  ElMessage.success(res.data)

  loadBooks()
}

const returnBook = async (id) => {

  const res = await axios.post(baseUrl + "/book/return/" + id)

  ElMessage.success(res.data)

  loadBooks()
}

// =======================
// 搜索
// =======================

const search = ref({
  bookName: '',
  author: '',
  category: ''
})

const searchBook = async () => {

  const res = await axios.get(baseUrl + "/book/search", {
    params: search.value
  })

  books.value = res.data
}

// =======================
// 借阅记录
// =======================

const records = ref([])

const loadRecords = async () => {

  const res = await axios.get(baseUrl + "/borrow/all")

  records.value = res.data
}

// =======================
// 菜单
// =======================

const handleMenu = (index) => {

  if (index === '1') {

    page.value = 'book'

    loadBooks()
  }

  if (index === '2') {

    page.value = 'record'

    loadRecords()
  }
}

onMounted(() => {

})

</script>

<style scoped>

.header{
  background:#2d3a4b;
  color:white;
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:0 30px;
  font-size:18px;
}

.title{
  font-size:22px;
  font-weight:bold;
}

.aside{
  background:#304156;
  color:white;
}

.login-box{
  height:80vh;
  display:flex;
  justify-content:center;
  align-items:center;
}

.el-menu{
  border:none;
}

</style>