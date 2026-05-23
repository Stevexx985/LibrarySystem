<template>
  <div>
    <h3>👤 读者管理</h3>
    <button @click="load">刷新</button>

    <table class="table">
      <tr>
        <th>ID</th>
        <th>编号</th>
        <th>姓名</th>
        <th>类型</th>
      </tr>

      <tr v-for="r in list" :key="r.id">
        <td>{{ r.id }}</td>
        <td>{{ r.readerNo }}</td>
        <td>{{ r.readerName }}</td>
        <td>{{ r.readerType }}</td>
      </tr>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getReaders } from "../api";

const list = ref([]);

const load = async () => {
  const res = await getReaders();
  list.value = res.data;
};

onMounted(load);
</script>