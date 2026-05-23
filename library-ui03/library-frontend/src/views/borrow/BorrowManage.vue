<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><ShoppingCart /></el-icon>借还管理</span>
      <div style="display:flex;gap:12px;">
        <el-button type="primary" icon="Plus" @click="borrowVisible=true">借书</el-button>
        <el-button type="success" icon="Upload" @click="returnVisible=true">还书</el-button>
        <el-button type="warning" icon="Refresh" @click="renewVisible=true">续借</el-button>
      </div>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-row :gutter="16" style="width:100%; display:flex; align-items:center;">
          <el-col :span="6">
            <el-form-item label="书名">
              <el-input v-model="searchForm.bookName" placeholder="请输入书名" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="读者姓名">
              <el-input v-model="searchForm.readerName" placeholder="请输入读者姓名" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="状态">
              <el-select v-model="searchForm.status" placeholder="选择状态" clearable style="width:100%">
                <el-option label="未归还" value="未归还" />
                <el-option label="已归还" value="已归还" />
                <el-option label="丢失" value="丢失" />
                <el-option label="损坏" value="损坏" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8" style="text-align:right;">
            <el-form-item>
              <el-button type="primary" icon="Search" @click="handleSearch">查询</el-button>
              <el-button icon="Refresh" @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <el-table :data="recordList" stripe border v-loading="loading" max-height="460">
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="id" label="借阅编号" width="90" align="center" />
      <el-table-column prop="bookId" label="书籍编号" width="90" align="center" />
      <el-table-column prop="readerId" label="读者编号" width="90" align="center" />
      <el-table-column prop="borrowDate" label="借书日期" width="110" />
      <el-table-column prop="deadline" label="应还日期" width="110" />
      <el-table-column prop="returnDate" label="实际还书" width="110" />
      <el-table-column prop="status" label="状态" width="100" align="center">
        <template #default="{row}">
          <el-tag :type="statusType(row.status)" size="small" effect="dark">{{row.status}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="260" fixed="right" align="center">
        <template #default="{row}">
          <el-button v-if="row.status==='未归还'" type="success" link size="small" icon="Upload" @click="handleReturn(row.id)">还书</el-button>
          <el-button v-if="row.status==='未归还'" type="warning" link size="small" icon="Refresh" @click="handleRenew(row.id)">续借</el-button>
          <el-button v-if="row.status==='未归还'" type="danger" link size="small" icon="Close" @click="handleLost(row.id)">丢失</el-button>
          <el-button v-if="row.status==='未归还'" type="info" link size="small" icon="Warning" @click="handleDamage(row.id)">损坏</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap">
      <el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" />
    </div>

    <!-- 借书对话框 -->
    <el-dialog v-model="borrowVisible" title="📖 借书" width="500px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="borrowFormRef" :model="borrowForm" :rules="borrowRules" label-width="100px">
        <el-form-item label="书籍编号" prop="bookId">
          <el-input-number v-model="borrowForm.bookId" :min="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="读者编号" prop="readerId">
          <el-input-number v-model="borrowForm.readerId" :min="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="借书期限(天)" prop="borrowDays">
          <el-input-number v-model="borrowForm.borrowDays" :min="1" :max="365" style="width:100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="borrowForm.remark" type="textarea" :rows="2" placeholder="选填备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="borrowVisible=false">取消</el-button>
        <el-button type="primary" :loading="borrowLoading" @click="handleBorrow">确认借书</el-button>
      </template>
    </el-dialog>

    <!-- 还书对话框 -->
    <el-dialog v-model="returnVisible" title="📥 还书" width="400px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="returnFormRef" :model="returnForm" :rules="returnRules" label-width="110px">
        <el-form-item label="借阅编号" prop="borrowId">
          <el-input-number v-model="returnForm.borrowId" :min="1" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="returnVisible=false">取消</el-button>
        <el-button type="success" :loading="returnLoading" @click="handleReturnSubmit">确认还书</el-button>
      </template>
    </el-dialog>

    <!-- 续借对话框 -->
    <el-dialog v-model="renewVisible" title="🔄 续借" width="400px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="renewFormRef" :model="renewForm" :rules="renewRules" label-width="110px">
        <el-form-item label="借阅编号" prop="borrowId">
          <el-input-number v-model="renewForm.borrowId" :min="1" style="width:100%" />
        </el-form-item>
        <el-alert title="续借将延长借书期限15天" type="info" :closable="false" show-icon />
      </el-form>
      <template #footer>
        <el-button @click="renewVisible=false">取消</el-button>
        <el-button type="warning" :loading="renewLoading" @click="handleRenewSubmit">确认续借</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import borrowService from '../../services/borrowService'

const loading = ref(false)
const recordList = ref([])
const pageNum = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({ bookName: '', readerName: '', status: '' })

const borrowVisible = ref(false)
const borrowLoading = ref(false)
const borrowFormRef = ref(null)
const borrowForm = reactive({ bookId: 1, readerId: 1, borrowDays: 30, remark: '' })
const borrowRules = {
  bookId: [{ required: true, message: '请输入书籍编号', trigger: 'blur' }],
  readerId: [{ required: true, message: '请输入读者编号', trigger: 'blur' }],
  borrowDays: [{ required: true, message: '请输入借书期限', trigger: 'blur' }]
}

const returnVisible = ref(false)
const returnLoading = ref(false)
const returnFormRef = ref(null)
const returnForm = reactive({ borrowId: 1 })
const returnRules = { borrowId: [{ required: true, message: '请输入借阅编号', trigger: 'blur' }] }

const renewVisible = ref(false)
const renewLoading = ref(false)
const renewFormRef = ref(null)
const renewForm = reactive({ borrowId: 1 })
const renewRules = { borrowId: [{ required: true, message: '请输入借阅编号', trigger: 'blur' }] }

function statusType(s) {
  return { '未归还':'warning', '已归还':'success', '丢失':'info', '损坏':'danger' }[s] || 'info'
}

async function fetchData() {
  loading.value = true
  try {
    const res = await borrowService.getList({})
    console.log('后端返回:', res)
    // 🔥 后端直接返回 List 数组
    if (Array.isArray(res)) {
      recordList.value = res
      total.value = res.length
    } else if (res && res.code === 200) {
      recordList.value = res.data.list || []
      total.value = res.data.total || 0
    } else {
      recordList.value = []
      total.value = 0
    }
  } catch (err) {
    console.error('❌ 错误:', err)
    ElMessage.error('获取借阅记录失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() { pageNum.value = 1; fetchData() }

function resetSearch() {
  searchForm.bookName = ''
  searchForm.readerName = ''
  searchForm.status = ''
  pageNum.value = 1
  fetchData()
}

async function handleBorrow() {
  if (!borrowFormRef.value) return
  await borrowFormRef.value.validate(async (valid) => {
    if (!valid) return
    borrowLoading.value = true
    try {
      const res = await borrowService.borrow(borrowForm)
      ElMessage.success(res || '✅ 借书成功')
      borrowVisible.value = false
      await fetchData()
    } catch {
      ElMessage.error('借书失败')
    } finally {
      borrowLoading.value = false
    }
  })
}

async function handleReturnSubmit() {
  if (!returnFormRef.value) return
  await returnFormRef.value.validate(async (valid) => {
    if (!valid) return
    returnLoading.value = true
    try {
      const res = await borrowService.returnBook(returnForm.borrowId)
      ElMessage.success(res || '✅ 还书成功')
      returnVisible.value = false
      await fetchData()
    } catch {
      ElMessage.error('还书失败')
    } finally {
      returnLoading.value = false
    }
  })
}

async function handleRenewSubmit() {
  if (!renewFormRef.value) return
  await renewFormRef.value.validate(async (valid) => {
    if (!valid) return
    renewLoading.value = true
    try {
      const res = await borrowService.renew(renewForm.borrowId)
      ElMessage.success(res || '✅ 续借成功')
      renewVisible.value = false
      await fetchData()
    } catch {
      ElMessage.error('续借失败')
    } finally {
      renewLoading.value = false
    }
  })
}

async function handleReturn(borrowId) {
  ElMessageBox.confirm('确认还书？', '提示', { type: 'info' })
    .then(async () => {
      try {
        const res = await borrowService.returnBook(borrowId)
        ElMessage.success(res || '✅ 还书成功')
        await fetchData()
      } catch {
        ElMessage.error('还书失败')
      }
    }).catch(() => {})
}

async function handleRenew(borrowId) {
  ElMessageBox.confirm('确认续借？（将延长15天）', '提示', { type: 'info' })
    .then(async () => {
      try {
        const res = await borrowService.renew(borrowId)
        ElMessage.success(res || '✅ 续借成功')
        await fetchData()
      } catch {
        ElMessage.error('续借失败')
      }
    }).catch(() => {})
}

async function handleLost(borrowId) {
  ElMessageBox.confirm('标记为丢失后需进行赔偿处理，确定吗？', '警告', {
    confirmButtonText: '确认丢失', cancelButtonText: '取消', type: 'warning'
  }).then(async () => {
    try {
      const res = await borrowService.markLost(borrowId)
      ElMessage.warning(res || '⚠️ 已标记为丢失')
      await fetchData()
    } catch {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

async function handleDamage(borrowId) {
  ElMessageBox.confirm('标记为损坏后需进行赔偿处理，确定吗？', '警告', {
    confirmButtonText: '确认损坏', cancelButtonText: '取消', type: 'warning'
  }).then(async () => {
    try {
      const res = await borrowService.markDamage(borrowId)
      ElMessage.warning(res || '⚠️ 已标记为损坏')
      await fetchData()
    } catch {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

onMounted(() => fetchData())
</script>

<style scoped>
.pagination-wrap { margin-top: 20px; display: flex; justify-content: flex-end; }
</style>
