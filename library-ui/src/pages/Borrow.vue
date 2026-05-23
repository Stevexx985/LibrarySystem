<template>
  <div>
    <h3>📖 借书操作</h3>

    <input v-model="form.bookId" placeholder="书ID">
    <input v-model="form.readerId" placeholder="读者ID">
    <input v-model="form.borrowDate" placeholder="借书日期">
    <input v-model="form.deadline" placeholder="截止日期">
    <button @click="submit">借书</button>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { addBorrow } from "../api";

const form = ref({
  bookId: "",
  readerId: "",
  borrowDate: "",
  deadline: "",
  remark: ""
});

const submit = async () => {
  await addBorrow(form.value);
  alert("借书成功");
};
</script>