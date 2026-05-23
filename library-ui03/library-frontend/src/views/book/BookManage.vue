<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><Reading /></el-icon>图书管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加图书</el-button>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-row :gutter="16" style="width:100%; display:flex; align-items:center;">
          <el-col :span="5">
            <el-form-item label="书名">
              <el-input v-model="searchForm.bookName" placeholder="请输入书名" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="作者">
              <el-input v-model="searchForm.author" placeholder="请输入作者" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="分类">
              <el-select v-model="searchForm.category" placeholder="选择分类" clearable style="width:100%">
                <el-option label="计算机科学" value="计算机科学" />
                <el-option label="文学" value="文学" />
                <el-option label="历史" value="历史" />
                <el-option label="哲学" value="哲学" />
                <el-option label="自然科学" value="自然科学" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="9" style="text-align:right;">
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
              <el-button icon="Refresh" @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <el-table :data="bookList" stripe border v-loading="loading" max-height="480">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="id" label="编号" width="80" align="center" />
      <el-table-column prop="bookName" label="书名" min-width="160" show-overflow-tooltip />
      <el-table-column prop="author" label="作者" width="140" />
      <el-table-column prop="category" label="分类" width="120" align="center">
        <template #default="{ row }"><el-tag :type="tagType(row.category)" size="small">{{ row.category }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="80" align="center" />
      <el-table-column prop="keywords" label="关键词" width="140" show-overflow-tooltip />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{ row }">
          <el-button type="primary" link icon="Edit" @click="openDialog(row)">编辑</el-button>
          <el-button type="danger" link icon="Delete" @click="handleDelete(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap">
      <el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50,100]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" />
    </div>
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑图书' : '添加图书'" width="600px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="90px">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="书名" prop="bookName"><el-input v-model="formData.bookName" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="作者" prop="author"><el-input v-model="formData.author" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="分类" prop="category"><el-select v-model="formData.category" placeholder="选择分类" style="width:100%"><el-option label="计算机科学" value="计算机科学" /><el-option label="文学" value="文学" /><el-option label="历史" value="历史" /><el-option label="哲学" value="哲学" /><el-option label="自然科学" value="自然科学" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="库存" prop="stock"><el-input-number v-model="formData.stock" :min="0" :max="999" style="width:100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="关键词"><el-input v-model="formData.keywords" placeholder="多个关键词用逗号分隔" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="formData.remark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" :loading="submitLoading" @click="handleSubmit">确定</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import bookService from '../../services/bookService'

const loading = ref(false)
const bookList = ref([])
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const editId = ref(null)

const searchForm = reactive({ bookName: '', author: '', category: '' })
const formData = reactive({ bookName: '', author: '', category: '', stock: 1, keywords: '', remark: '' })
const rules = {
  bookName: [{ required: true, message: '请输入书名', trigger: 'blur' }],
  author: [{ required: true, message: '请输入作者', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

function tagType(c) { return { '计算机科学':'primary','文学':'success','历史':'warning','哲学':'info','自然科学':'danger' }[c]||'info' }

// 🔥 改成和读者管理一模一样的 fetchData 风格
async function fetchData() {
  loading.value = true
  try {
    const params = { page: pageNum.value, pageSize: pageSize.value }
    if (searchForm.bookName) params.bookName = searchForm.bookName
    if (searchForm.author) params.author = searchForm.author
    if (searchForm.category) params.category = searchForm.category
    
    const res = await bookService.getList(params)
    console.log('📚 图书后端返回:', res)
    
    if (res && res.code === 200) {
      bookList.value = res.data.list || []
      total.value = res.data.total || 0
    }
  } catch (err) {
    console.error('❌ 错误详情:', err)
    ElMessage.error('获取图书列表失败')
  } finally {
    loading.value = false
  }
}


function handleSearch() { pageNum.value = 1; fetchData() }

function resetSearch() {
  searchForm.bookName = ''
  searchForm.author = ''
  searchForm.category = ''
  pageNum.value = 1
  fetchData()
}

function openDialog(row) {
  if (row) {
    isEdit.value = true
    editId.value = row.id
    formData.bookName = row.bookName || ''
    formData.author = row.author || ''
    formData.category = row.category || ''
    formData.stock = row.stock || 1
    formData.keywords = row.keywords || ''
    formData.remark = row.remark || ''
  } else {
    isEdit.value = false
    editId.value = null
    formData.bookName = ''
    formData.author = ''
    formData.category = ''
    formData.stock = 1
    formData.keywords = ''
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
        await bookService.update({ ...formData, id: editId.value })
        ElMessage.success('📚 图书更新成功')
      } else {
        await bookService.add(formData)
        ElMessage.success('📚 图书添加成功')
      }
      dialogVisible.value = false
      await fetchData()
    } catch (err) {
      console.error('❌ 操作错误:', err)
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
      await bookService.delete(id)
      ElMessage.success('🗑️ 删除成功')
      await fetchData()
    } catch {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(() => fetchData())
</script>
