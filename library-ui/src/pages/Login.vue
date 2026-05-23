<template>
  <div class="login-box">

    <h2>📚 图书馆管理系统登录</h2>

    <div class="form">
      <input v-model="username" placeholder="用户名">
      <input v-model="password" type="password" placeholder="密码">

      <select v-model="role">
        <option value="管理员">管理员</option>
        <option value="读者">读者</option>
      </select>

      <button @click="login">登录</button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

  </div>
</template>

<script setup>
import { ref } from "vue";

// ⭐ 父组件传方法
const emit = defineEmits(["success"]);

const username = ref("");
const password = ref("");
const role = ref("管理员");
const error = ref("");

const login = () => {

  if (!username.value || !password.value) {
    error.value = "请输入用户名和密码";
    return;
  }

  const user = {
    username: username.value,
    role: role.value
  };

  localStorage.setItem("user", JSON.stringify(user));

  // ⭐ 通知App.vue登录成功
  emit("success", user);
};
</script>

<style>
.login-box {
  width: 350px;
  margin: 120px auto;
  text-align: center;
  font-family: sans-serif;
  border: 1px solid #ccc;
  padding: 20px;
  border-radius: 8px;
}

.form input,
.form select {
  width: 90%;
  margin: 8px 0;
  padding: 6px;
}

button {
  width: 95%;
  padding: 8px;
  background: #409eff;
  color: white;
  border: none;
  cursor: pointer;
}

.error {
  color: red;
}
</style>