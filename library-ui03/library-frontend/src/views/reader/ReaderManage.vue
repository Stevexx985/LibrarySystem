<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><User /></el-icon>读者管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加读者</el-button>
    </div>
   <div class="search-area">
  <el-form :model="searchForm" layout="inline">
    <el-row :gutter="16" style="width:100%; display:flex; align-items:center;">
      <el-col :span="6">
        <el-form-item label="姓名">
          <el-input v-model="searchForm.readerName" placeholder="请输入姓名" clearable />
        </el-form-item>
      </el-col>
      <el-col :span="6">
        <el-form-item label="读者类型">
          <el-select v-model="searchForm.readerType" placeholder="选择类型" clearable style="width:100%">
            <el-option label="学生" value="学生" />
            <el-option label="教师" value="教师" />
            <el-option label="教职工" value="教职工" />
          </el-select>
        </el-form-item>
      </el-col>
      <el-col :span="12" style="text-align:right;">
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
          <el-button icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</div>

    <el-table :data="readerList" stripe border v-loading="loading" max-height="480">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="id" label="ID" width="70" align="center" />
      <el-table-column prop="readerNo" label="读者编号" width="130" />
      <el-table-column prop="readerName" label="姓名" width="120" />
      <el-table-column prop="gender" label="性别" width="70" align="center"><template #default="{row}"><el-tag :type="row.gender==='男'?'primary':'success'" size="small">{{row.gender}}</el-tag></template></el-table-column>
      <el-table-column prop="readerType" label="读者类型" width="110" align="center" />
      <el-table-column prop="maxBorrowNum" label="最大可借" width="100" align="center" />
      <el-table-column prop="borrowDays" label="借书期限(天)" width="120" align="center" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{row}"><el-button type="primary" link icon="Edit" @click="openDialog(row)">编辑</el-button><el-button type="danger" link icon="Delete" @click="handleDelete(row.id)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" /></div>
    <el-dialog v-model="dialogVisible" :title="isEdit?'编辑读者':'添加读者'" width="650px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="110px">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="读者编号" prop="readerNo"><el-input v-model="formData.readerNo" placeholder="如 R-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="姓名" prop="readerName"><el-input v-model="formData.readerName" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="性别" prop="gender"><el-radio-group v-model="formData.gender"><el-radio label="男">男</el-radio><el-radio label="女">女</el-radio></el-radio-group></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="读者类型" prop="readerType"><el-select v-model="formData.readerType" style="width:100%"><el-option label="学生" value="学生" /><el-option label="教师" value="教师" /><el-option label="教职工" value="教职工" /></el-select></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="最大可借" prop="maxBorrowNum"><el-input-number v-model="formData.maxBorrowNum" :min="1" :max="50" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="借书期限(天)" prop="borrowDays"><el-input-number v-model="formData.borrowDays" :min="1" :max="365" style="width:100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="手机号" prop="phone"><el-input v-model="formData.phone" placeholder="请输入手机号" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import readerService from '../../services/readerService'

const loading = ref(false)
const readerList = ref([])
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const editId = ref(null)

const searchForm = reactive({ readerName: '', readerType: '' })

const formData = reactive({
  readerNo: '',
  readerName: '',
  gender: '男',
  readerType: '学生',
  maxBorrowNum: 5,
  borrowDays: 30,
  phone: '',
  remark: ''
})

const rules = {
  readerNo: [{ required: true, message: '请输入读者编号', trigger: 'blur' }],
  readerName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  readerType: [{ required: true, message: '请选择读者类型', trigger: 'change' }]
}

async function fetchData() {
  loading.value = true
  try {
    const params = { page: pageNum.value, pageSize: pageSize.value }
    if (searchForm.readerName) params.readerName = searchForm.readerName
    if (searchForm.readerType) params.readerType = searchForm.readerType
    const res = await readerService.getList(params)
    readerList.value = res.data.list
    total.value = res.data.total
  } catch {
    ElMessage.error('获取读者列表失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() { pageNum.value = 1; fetchData() }

function resetSearch() {
  searchForm.readerName = ''
  searchForm.readerType = ''
  pageNum.value = 1
  fetchData()
}

function openDialog(row) {
  if (row) {
    isEdit.value = true
    editId.value = row.id
    formData.readerNo = row.readerNo || ''
    formData.readerName = row.readerName || ''
    formData.gender = row.gender || '男'
    formData.readerType = row.readerType || '学生'
    formData.maxBorrowNum = row.maxBorrowNum || 5
    formData.borrowDays = row.borrowDays || 30
    formData.phone = row.phone || ''
    formData.remark = row.remark || ''
  } else {
    isEdit.value = false
    editId.value = null
    formData.readerNo = ''
    formData.readerName = ''
    formData.gender = '男'
    formData.readerType = '学生'
    formData.maxBorrowNum = 5
    formData.borrowDays = 30
    formData.phone = ''
    formData.remark = ''
  }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) {
        await readerService.update({ ...formData, id: editId.value })
        ElMessage.success('👤 读者信息更新成功')
      } else {
        await readerService.add(formData)
        ElMessage.success('👤 读者添加成功')
      }
      dialogVisible.value = false
      await fetchData()
    } catch {
      ElMessage.error('操作失败')
    } finally {
      submitLoading.value = false
    }
  })
}

async function handleDelete(id) {
  ElMessageBox.confirm('确定要删除吗？', '警告', {
    confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning'
  }).then(async () => {
    try {
      await readerService.delete(id)
      ElMessage.success('🗑️ 删除成功')
      await fetchData()
    } catch {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => fetchData())
</script>
