<template>
  <div>
    <h3>📄 借阅记录</h3>

    <button @click="load">刷新</button>

    <table class="table">
      <tr>
        <th>ID</th>
        <th>书ID</th>
        <th>读者ID</th>
        <th>状态</th>
      </tr>

      <tr v-for="r in list" :key="r.id">
        <td>{{ r.id }}</td>
        <td>{{ r.bookId }}</td>
        <td>{{ r.readerId }}</td>
        <td>{{ r.status }}</td>
      </tr>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { getBorrowList } from "../api";

const list = ref([]);

const load = async () => {
  const res = await getBorrowList();
  list.value = res.data;
};

onMounted(load);
</script>