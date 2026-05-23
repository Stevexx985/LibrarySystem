<template>

  <div class="book-page">

    <!-- 顶部 -->
    <div class="top-bar">

      <h2>📖 图书管理</h2>

      <div class="search-box">

        <input
            v-model="search.bookName"
            placeholder="输入书名"
        >

        <input
            v-model="search.author"
            placeholder="输入作者"
        >

        <input
            v-model="search.category"
            placeholder="输入分类"
        >

        <button class="search-btn" @click="searchBook">
          搜索
        </button>

        <button class="reset-btn" @click="loadBooks">
          重置
        </button>

      </div>

    </div>

    <!-- 表格 -->
    <div class="table-box">

      <table>

        <thead>

        <tr>

          <th>ID</th>

          <th>书名</th>

          <th>作者</th>

          <th>分类</th>

          <th>库存</th>

          <th width="300">操作</th>

        </tr>

        </thead>

        <tbody>

        <tr
            v-for="book in books"
            :key="book.id"
        >

          <td>{{ book.id }}</td>

          <td>{{ book.bookName }}</td>

          <td>{{ book.author }}</td>

          <td>{{ book.category }}</td>

          <td>

            <span
                :class="book.stock <= 3 ? 'danger-stock' : 'normal-stock'"
            >
              {{ book.stock }}
            </span>

          </td>

          <td>

            <button
                class="borrow-btn"
                @click="borrowBook(book.id)"
            >
              借书
            </button>

            <button
                class="return-btn"
                @click="returnBook(book.id)"
            >
              还书
            </button>

            <button
                class="delete-btn"
                @click="deleteBook(book.id)"
            >
              删除
            </button>

          </td>

        </tr>

        </tbody>

      </table>

    </div>

  </div>

</template>

<script setup>

import { ref, onMounted } from "vue";
import axios from "axios";

// 后端地址
const baseUrl = "http://localhost:8080";

// 图书列表
const books = ref([]);

// 搜索条件
const search = ref({

  bookName: "",

  author: "",

  category: ""
});

// =======================
// 查询全部
// =======================

const loadBooks = async () => {

  try {

    const res = await axios.get(
        baseUrl + "/book/all"
    );

    books.value = res.data;

  } catch (e) {

    alert("获取图书失败");
  }
};

// =======================
// 搜索
// =======================

const searchBook = async () => {

  try {

    const res = await axios.get(
        baseUrl + "/book/search",
        {
          params: search.value
        }
    );

    books.value = res.data;

  } catch (e) {

    alert("搜索失败");
  }
};

// =======================
// 删除
// =======================

const deleteBook = async (id) => {

  if (!confirm("确定删除该图书吗？")) {
    return;
  }

  try {

    const res = await axios.delete(
        baseUrl + "/book/delete/" + id
    );

    alert(res.data);

    loadBooks();

  } catch (e) {

    alert("删除失败");
  }
};

// =======================
// 借书
// =======================

const borrowBook = async (id) => {

  try {

    const res = await axios.post(
        baseUrl + "/book/borrow/" + id
    );

    alert(res.data);

    loadBooks();

  } catch (e) {

    alert("借书失败");
  }
};

// =======================
// 还书
// =======================

const returnBook = async (id) => {

  try {

    const res = await axios.post(
        baseUrl + "/book/return/" + id
    );

    alert(res.data);

    loadBooks();

  } catch (e) {

    alert("还书失败");
  }
};

// 页面加载自动查询
onMounted(() => {

  loadBooks();
});

</script>

<style scoped>

.book-page{

  padding:20px;
}

/* 顶部 */

.top-bar{

  display:flex;

  justify-content:space-between;

  align-items:center;

  margin-bottom:20px;
}

.search-box{

  display:flex;

  gap:10px;
}

.search-box input{

  padding:8px 12px;

  border:1px solid #ccc;

  border-radius:6px;

  width:160px;
}

/* 按钮 */

button{

  border:none;

  padding:8px 14px;

  border-radius:6px;

  cursor:pointer;

  color:white;
}

.search-btn{

  background:#409eff;
}

.reset-btn{

  background:#909399;
}

.borrow-btn{

  background:#67c23a;

  margin-right:8px;
}

.return-btn{

  background:#e6a23c;

  margin-right:8px;
}

.delete-btn{

  background:#f56c6c;
}

/* 表格 */

.table-box{

  background:white;

  border-radius:10px;

  overflow:hidden;

  box-shadow:0 2px 8px rgba(0,0,0,.08);
}

table{

  width:100%;

  border-collapse:collapse;
}

th{

  background:#409eff;

  color:white;

  padding:14px;
}

td{

  padding:14px;

  text-align:center;

  border-bottom:1px solid #eee;
}

tr:hover{

  background:#f5f7fa;
}

/* 库存颜色 */

.normal-stock{

  color:#67c23a;

  font-weight:bold;
}

.danger-stock{

  color:red;

  font-weight:bold;
}

</style>