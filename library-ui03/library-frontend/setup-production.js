import fs from 'fs'
import path from 'path'

const files = {}

// ===================== 1. src/config/index.js =====================
files['src/config/index.js'] = `const config = {
  // false = 生产模式，连接后端数据库
  useMock: false
}

export default config
`

// ===================== 2. src/services/bookService.js =====================
files['src/services/bookService.js'] = `import * as bookApi from '../api/book'

export const bookService = {
  async getList(params) { return bookApi.getBookList(params) },
  async add(book) { return bookApi.addBook(book) },
  async update(book) { return bookApi.updateBook(book) },
  async delete(id) { return bookApi.deleteBook(id) }
}

export default bookService
`

// ===================== 3. src/services/readerService.js =====================
files['src/services/readerService.js'] = `import * as readerApi from '../api/reader'

export const readerService = {
  async getList(params) { return readerApi.getReaderList(params) },
  async add(reader) { return readerApi.addReader(reader) },
  async update(reader) { return readerApi.updateReader(reader) },
  async delete(id) { return readerApi.deleteReader(id) }
}

export default readerService
`

// ===================== 4. src/api/request.js =====================
files['src/api/request.js'] = `import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

request.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = \`Bearer \${token}\`
    return config
  },
  error => Promise.reject(error)
)

request.interceptors.response.use(
  response => response.data,
  error => {
    if (error.response) {
      const { status, data } = error.response
      if (status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('userInfo')
        router.push('/login')
        ElMessage.error('登录已过期，请重新登录')
      } else if (status === 403) {
        ElMessage.error('权限不足')
      } else {
        ElMessage.error(data?.message || '请求失败')
      }
    } else {
      ElMessage.error('网络错误，请检查后端是否启动')
    }
    return Promise.reject(error)
  }
)

export default request
`

// ===================== 5. src/api/book.js =====================
files['src/api/book.js'] = `import request from './request'

export function getBookList(params) { return request.get('/books', { params }) }
export function addBook(data) { return request.post('/books', data) }
export function updateBook(data) { return request.put('/books', data) }
export function deleteBook(id) { return request.delete(\`/books/\${id}\`) }
`

// ===================== 6. src/api/reader.js =====================
files['src/api/reader.js'] = `import request from './request'

export function getReaderList(params) { return request.get('/readers', { params }) }
export function addReader(data) { return request.post('/readers', data) }
export function updateReader(data) { return request.put('/readers', data) }
export function deleteReader(id) { return request.delete(\`/readers/\${id}\`) }
`

// ===================== 7. src/api/borrow.js =====================
files['src/api/borrow.js'] = `import request from './request'

export function getBorrowRecords(params) { return request.get('/borrow-records', { params }) }
export function borrowBook(data) { return request.post('/borrow-records/borrow', data) }
export function returnBook(borrowId) { return request.post(\`/borrow-records/return/\${borrowId}\`) }
export function renewBook(borrowId) { return request.post(\`/borrow-records/renew/\${borrowId}\`) }
export function markLost(borrowId) { return request.post(\`/borrow-records/lost/\${borrowId}\`) }
export function markDamage(borrowId) { return request.post(\`/borrow-records/damage/\${borrowId}\`) }
`

// ===================== 8. src/api/compensation.js =====================
files['src/api/compensation.js'] = `import request from './request'

export function getCompensationList(params) { return request.get('/compensations', { params }) }
export function generateCompensation(data) { return request.post('/compensations/generate', data) }
export function payCompensation(id) { return request.put(\`/compensations/pay/\${id}\`) }
`

// ===================== 9. src/api/user.js =====================
files['src/api/user.js'] = `import request from './request'

export function loginAPI(data) { return request.post('/users/login', data) }
`

// ===================== 10. BookManage.vue（生产模式） =====================
files['src/views/book/BookManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><Reading /></el-icon>图书管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加图书</el-button>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-form-item label="书名"><el-input v-model="searchForm.bookName" placeholder="请输入书名" clearable /></el-form-item>
        <el-form-item label="作者"><el-input v-model="searchForm.author" placeholder="请输入作者" clearable /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="searchForm.category" placeholder="选择分类" clearable style="width:140px;">
            <el-option label="计算机科学" value="计算机科学" /><el-option label="文学" value="文学" />
            <el-option label="历史" value="历史" /><el-option label="哲学" value="哲学" /><el-option label="自然科学" value="自然科学" />
          </el-select>
        </el-form-item>
        <el-form-item><el-button type="primary" icon="Search" @click="handleSearch">查询</el-button><el-button icon="Refresh" @click="resetSearch">重置</el-button></el-form-item>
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

function tagType(c) { return { '计算机科学':'primary','文学':'success','历史':'warning','哲学':'info','自然科学':'danger' }[c]||'' }

async function fetchData() {
  loading.value = true
  try {
    const res = await bookService.getList({ ...searchForm, page: pageNum.value, pageSize: pageSize.value })
    bookList.value = res.data.list
    total.value = res.data.total
  } catch { ElMessage.error('获取图书列表失败') }
  finally { loading.value = false }
}

function handleSearch() { pageNum.value = 1; fetchData() }
function resetSearch() { searchForm.bookName=''; searchForm.author=''; searchForm.category=''; pageNum.value = 1; fetchData() }

function openDialog(row) {
  if (row) { isEdit.value = true; editId.value = row.id; Object.assign(formData, row) }
  else { isEdit.value = false; editId.value = null; formData.bookName=''; formData.author=''; formData.category=''; formData.stock=1; formData.keywords=''; formData.remark='' }
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value = true
    try {
      if (isEdit.value) { await bookService.update({ ...formData, id: editId.value }); ElMessage.success('📚 图书更新成功') }
      else { await bookService.add(formData); ElMessage.success('📚 图书添加成功') }
      dialogVisible.value = false; await fetchData()
    } catch { ElMessage.error('操作失败') }
    finally { submitLoading.value = false }
  })
}

async function handleDelete(id) {
  ElMessageBox.confirm('确定要删除吗？', '警告', { confirmButtonText:'确定', cancelButtonText:'取消', type:'warning' })
    .then(async () => { try { await bookService.delete(id); ElMessage.success('🗑️ 删除成功'); await fetchData() } catch { ElMessage.error('删除失败') } })
    .catch(() => {})
}

onMounted(() => fetchData())
</script>
`

// ===================== 11. ReaderManage.vue（生产模式） =====================
files['src/views/reader/ReaderManage.vue'] = `<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><User /></el-icon>读者管理</span>
      <el-button type="primary" icon="Plus" @click="openDialog()">添加读者</el-button>
    </div>
    <div class="search-area">
      <el-form :model="searchForm" layout="inline">
        <el-form-item label="姓名"><el-input v-model="searchForm.name" placeholder="请输入姓名" clearable /></el-form-item>
        <el-form-item label="性别"><el-select v-model="searchForm.gender" placeholder="选择性别" clearable style="width:120px;"><el-option label="男" value="男" /><el-option label="女" value="女" /></el-select></el-form-item>
        <el-form-item label="读者类型"><el-select v-model="searchForm.readerType" placeholder="选择类型" clearable style="width:140px;"><el-option label="学生" value="学生" /><el-option label="教师" value="教师" /><el-option label="教职工" value="教职工" /></el-select></el-form-item>
        <el-form-item><el-button type="primary" icon="Search" @click="handleSearch">查询</el-button><el-button icon="Refresh" @click="resetSearch">重置</el-button></el-form-item>
      </el-form>
    </div>
    <el-table :data="readerList" stripe border v-loading="loading" max-height="480">
      <el-table-column type="index" label="序号" width="70" align="center" />
      <el-table-column prop="id" label="编号" width="80" align="center" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="gender" label="性别" width="80" align="center"><template #default="{row}"><el-tag :type="row.gender==='男'?'primary':'success'" size="small">{{row.gender}}</el-tag></template></el-table-column>
      <el-table-column prop="readerType" label="读者类型" width="120" align="center" />
      <el-table-column prop="borrowCount" label="已借数量" width="100" align="center" />
      <el-table-column prop="maxBorrow" label="最大可借" width="100" align="center" />
      <el-table-column prop="borrowDays" label="借书期限(天)" width="120" align="center" />
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column label="操作" width="200" fixed="right" align="center">
        <template #default="{row}"><el-button type="primary" link icon="Edit" @click="openDialog(row)">编辑</el-button><el-button type="danger" link icon="Delete" @click="handleDelete(row.id)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" @size-change="fetchData" @current-change="fetchData" /></div>
    <el-dialog v-model="dialogVisible" :title="isEdit?'编辑读者':'添加读者'" width="600px" :close-on-click-modal="false" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="姓名" prop="name"><el-input v-model="formData.name" /></el-form-item></el-col><el-col :span="12"><el-form-item label="性别" prop="gender"><el-radio-group v-model="formData.gender"><el-radio label="男">男</el-radio><el-radio label="女">女</el-radio></el-radio-group></el-form-item></el-col></el-row>
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="读者类型" prop="readerType"><el-select v-model="formData.readerType" style="width:100%"><el-option label="学生" value="学生" /><el-option label="教师" value="教师" /><el-option label="教职工" value="教职工" /></el-select></el-form-item></el-col><el-col :span="12"><el-form-item label="借书期限(天)" prop="borrowDays"><el-input-number v-model="formData.borrowDays" :min="1" :max="365" style="width:100%" /></el-form-item></el-col></el-row>
        <el-row :gutter="20"><el-col :span="12"><el-form-item label="最大可借" prop="maxBorrow"><el-input-number v-model="formData.maxBorrow" :min="1" :max="50" style="width:100%" /></el-form-item></el-col><el-col :span="12"><el-form-item label="已借数量" prop="borrowCount"><el-input-number v-model="formData.borrowCount" :min="0" :max="50" style="width:100%" /></el-form-item></el-col></el-row>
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
const searchForm = reactive({ name: '', gender: '', readerType: '' })
const formData = reactive({ name: '', gender: '男', readerType: '学生', borrowDays: 30, maxBorrow: 5, borrowCount: 0, remark: '' })
const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  readerType: [{ required: true, message: '请选择读者类型', trigger: 'change' }]
}

async function fetchData() {
  loading.value = true
  try {
    const res = await readerService.getList({ ...searchForm, page: pageNum.value, pageSize: pageSize.value })
    readerList.value = res.data.list; total.value = res.data.total
  } catch { ElMessage.error('获取读者列表失败') }
  finally { loading.value = false }
}

function handleSearch() { pageNum.value = 1; fetchData() }
function resetSearch() { searchForm.name=''; searchForm.gender=''; searchForm.readerType=''; pageNum.value=1; fetchData() }

function openDialog(row) {
  if (row) { isEdit.value=true; editId.value=row.id; Object.assign(formData, row) }
  else { isEdit.value=false; editId.value=null; formData.name=''; formData.gender='男'; formData.readerType='学生'; formData.borrowDays=30; formData.maxBorrow=5; formData.borrowCount=0; formData.remark='' }
  dialogVisible.value=true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitLoading.value=true
    try {
      if (isEdit.value) { await readerService.update({ ...formData, id: editId.value }); ElMessage.success('👤 读者信息更新成功') }
      else { await readerService.add(formData); ElMessage.success('👤 读者添加成功') }
      dialogVisible.value=false; await fetchData()
    } catch { ElMessage.error('操作失败') }
    finally { submitLoading.value=false }
  })
}

async function handleDelete(id) {
  ElMessageBox.confirm('确定要删除吗？', '警告', { confirmButtonText:'确定', cancelButtonText:'取消', type:'warning' })
    .then(async () => { try { await readerService.delete(id); ElMessage.success('🗑️ 删除成功'); await fetchData() } catch { ElMessage.error('删除失败') } })
    .catch(() => {})
}

onMounted(() => fetchData())
</script>
`

// ===================== 写入所有文件 =====================
let successCount = 0
let failCount = 0

for (const [filePath, content] of Object.entries(files)) {
  try {
    const fullPath = path.resolve(filePath)
    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(fullPath, content, 'utf-8')
    console.log('✅ 已创建: ' + filePath)
    successCount++
  } catch (err) {
    console.error('❌ 创建失败: ' + filePath + ' - ' + err.message)
    failCount++
  }
}

console.log('\n📊 总计: ' + successCount + ' 个文件创建成功, ' + failCount + ' 个失败')
