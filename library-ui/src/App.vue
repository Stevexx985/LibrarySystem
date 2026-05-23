<template>

  <!-- 未登录 -->
  <Login
      v-if="!user"
      @success="handleLogin"
  />

  <!-- 登录后 -->
  <div v-else class="layout">

    <!-- 顶部 -->
    <div class="header">

      <div class="logo">
        📚 图书馆管理系统
      </div>

      <div class="user-info">

        {{ user.username }}
        （{{ user.role }}）

        <button @click="logout">
          退出登录
        </button>

      </div>

    </div>

    <!-- 主体 -->
    <div class="main">

      <!-- 左侧菜单 -->
      <div class="sidebar">

        <div
            class="menu-item"
            :class="{active:page==='home'}"
            @click="page='home'"
        >
          首页
        </div>

        <div
            class="menu-item"
            :class="{active:page==='book'}"
            @click="page='book'"
        >
          图书管理
        </div>

        <div
            class="menu-item"
            :class="{active:page==='record'}"
            @click="page='record'"
        >
          借阅记录
        </div>

      </div>

      <!-- 右侧内容 -->
      <div class="content">

        <div v-if="page==='home'">

          <h1>欢迎进入图书馆管理系统</h1>

          <p>
            当前身份：
            {{ user.role }}
          </p>

        </div>

        <div v-if="page==='book'">

          <h1>📖 图书管理</h1>

          <table>

            <tr>
              <th>ID</th>
              <th>书名</th>
              <th>作者</th>
              <th>库存</th>
            </tr>

            <tr v-for="b in books" :key="b.id">
              <td>{{ b.id }}</td>
              <td>{{ b.bookName }}</td>
              <td>{{ b.author }}</td>
              <td>{{ b.stock }}</td>
            </tr>

          </table>

        </div>

        <div v-if="page==='record'">

          <h1>📋 借阅记录</h1>

          <p>这里后面接 BorrowRecord 接口</p>

        </div>

      </div>

    </div>

  </div>

</template>

<script setup>

import { ref } from "vue";

import Login from "./pages/Login.vue";

// 登录用户
const user = ref(null);

// 当前页面
const page = ref("home");

// 模拟图书数据
const books = ref([
  {
    id:1,
    bookName:"Java程序设计",
    author:"张三",
    stock:10
  },
  {
    id:2,
    bookName:"SpringBoot开发",
    author:"李四",
    stock:5
  }
]);

// 登录成功
const handleLogin = (u) => {

  user.value = u;
};

// 退出登录
const logout = () => {

  user.value = null;

  localStorage.removeItem("user");
};

</script>

<style>

body{

  margin:0;

  font-family:Arial;
}

.layout{

  height:100vh;

  display:flex;

  flex-direction:column;
}

.header{

  height:60px;

  background:#2d3a4b;

  color:white;

  display:flex;

  justify-content:space-between;

  align-items:center;

  padding:0 30px;
}

.logo{

  font-size:22px;

  font-weight:bold;
}

.user-info button{

  margin-left:15px;

  padding:6px 12px;

  border:none;

  background:#f56c6c;

  color:white;

  border-radius:5px;

  cursor:pointer;
}

.main{

  flex:1;

  display:flex;
}

.sidebar{

  width:220px;

  background:#304156;

  color:white;
}

.menu-item{

  padding:18px;

  cursor:pointer;

  border-bottom:1px solid rgba(255,255,255,.1);
}

.menu-item:hover{

  background:#409eff;
}

.active{

  background:#409eff;
}

.content{

  flex:1;

  padding:30px;

  background:#f5f7fa;
}

table{

  width:100%;

  border-collapse:collapse;

  background:white;
}

th,
td{

  border:1px solid #ddd;

  padding:12px;

  text-align:center;
}

th{

  background:#409eff;

  color:white;
}

</style>