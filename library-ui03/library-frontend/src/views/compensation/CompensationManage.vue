<template>
  <div class="page-container">
    <div class="page-header">
      <span class="page-title"><el-icon class="page-title-icon"><Warning /></el-icon>赔偿管理</span>
      <el-button type="danger" icon="Plus" @click="genVisible=true">生成赔偿</el-button>
    </div>
    <el-row :gutter="20" style="margin-bottom:20px;">
      <el-col :span="6" v-for="item in statItems" :key="item.label">
        <div class="stat-card" :style="{background:item.bg}">
          <div class="stat-value" :style="{color:item.color}">{{item.value}}</div>
          <div class="stat-label">{{item.label}}</div>
        </div>
      </el-col>
    </el-row>
    <el-table :data="compList" stripe border v-loading="loading" max-height="460">
      <el-table-column type="index" label="序号" width="60" align="center" />
      <el-table-column prop="id" label="赔偿编号" width="90" align="center" />
      <el-table-column prop="borrowId" label="借阅编号" width="90" align="center" />
      <el-table-column prop="compensationType" label="类型" width="120" align="center">
        <template #default="{row}"><el-tag :type="typeTag(row.compensationType)" size="small" effect="dark">{{typeLabel(row.compensationType)}}</el-tag></template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="180" />
      <el-table-column prop="amount" label="金额(元)" width="120" align="center"><template #default="{row}"><span style="color:#f56c6c;font-weight:700;font-size:16px;">¥{{row.amount.toFixed(2)}}</span></template></el-table-column>
      <el-table-column prop="status" label="状态" width="100" align="center"><template #default="{row}"><el-tag :type="row.status==='UNPAID'?'danger':'success'" size="small">{{row.status==='UNPAID'?'未支付':'已支付'}}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="140" fixed="right" align="center"><template #default="{row}"><el-button v-if="row.status==='UNPAID'" type="success" icon="Money" size="small" @click="handlePay(row.id)">支付</el-button><span v-else style="color:#67c23a;">✅ 已支付</span></template></el-table-column>
    </el-table>
    <div class="pagination-wrap"><el-pagination v-model:current-page="pageNum" v-model:page-size="pageSize" :page-sizes="[10,20,50]" :total="total" layout="total, sizes, prev, pager, next, jumper" /></div>

    <el-dialog v-model="genVisible" title="💰 生成赔偿记录" width="450px" :close-on-click-modal="false" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="借阅编号"><el-input-number v-model="genForm.borrowId" :min="1" style="width:100%" /></el-form-item>
        <el-form-item label="赔偿类型"><el-select v-model="genForm.type" style="width:100%"><el-option label="超期赔偿（每天1元）" value="OVERDUE" /><el-option label="丢失赔偿（50元）" value="LOST" /><el-option label="损坏赔偿（20元）" value="DAMAGE" /></el-select></el-form-item>
      </el-form>
      <template #footer><el-button @click="genVisible=false">取消</el-button><el-button type="danger" @click="handleGenerate">确认生成</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const compList = ref([
  { id: 1, borrowId: 2, compensationType: 'OVERDUE', description: '超期 2 天', amount: 2, status: 'UNPAID' },
  { id: 2, borrowId: 5, compensationType: 'LOST', description: '图书丢失', amount: 50, status: 'UNPAID' },
  { id: 3, borrowId: 3, compensationType: 'DAMAGE', description: '图书损坏', amount: 20, status: 'PAID' },
])
const pageNum = ref(1); const pageSize = ref(10); const total = ref(3)
const genVisible = ref(false); const genForm = reactive({ borrowId: 1, type: 'OVERDUE' })

const statItems = [
  { label: '待支付赔偿', value: 5, color: '#f56c6c', bg: 'linear-gradient(135deg,#fef0f0,#fde2e2)' },
  { label: '已支付赔偿', value: 12, color: '#67c23a', bg: 'linear-gradient(135deg,#f0f9eb,#e1f3d8)' },
  { label: '总赔偿金额', value: '¥386', color: '#e6a23c', bg: 'linear-gradient(135deg,#fdf6ec,#faecd8)' },
  { label: '本月新增', value: 3, color: '#409eff', bg: 'linear-gradient(135deg,#ecf5ff,#d9ecff)' }
]

function typeTag(t) { return { OVERDUE:'warning', LOST:'danger', DAMAGE:'info' }[t]||'' }
function typeLabel(t) { return { OVERDUE:'⏰ 超期赔偿', LOST:'📕 丢失赔偿', DAMAGE:'📗 损坏赔偿' }[t]||t }

function handleGenerate() { ElMessage.success('💰 赔偿记录已生成'); genVisible.value = false }
function handlePay(id) { ElMessageBox.confirm('确认收到赔偿款项了吗？','确认支付',{confirmButtonText:'确认支付',type:'success'}).then(()=>{ElMessage.success('✅ 支付成功')}).catch(()=>{}) }
</script>
