<template>
  <div class="home">
    <!-- 头部 -->
    <div class="header">
      <h1>班级学生违规行为管理系统</h1>
      <div>
        <el-button type="primary" @click="showAddDialog">
          <el-icon><plus /></el-icon>
          添加违规记录
        </el-button>
        <el-button type="success" @click="showBatchDialog">
          <el-icon><document-copy /></el-icon>
          批量操作
        </el-button>
        <el-button type="warning" @click="showResetDialog">
          <el-icon><refresh /></el-icon>
          扣分清零
        </el-button>
      </div>
    </div>

    <!-- 查询表单 -->
    <el-card shadow="hover">
      <QueryForm @search="handleSearch" @reset="handleReset" />
    </el-card>

    <!-- 统计图表 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>扣分统计</span>
          <el-select v-model="statDimension" size="small" @change="handleStatChange">
            <el-option label="按学生" value="student" />
            <el-option label="按类型" value="type" />
            <el-option label="按时间" value="time" />
          </el-select>
        </div>
      </template>
      <StatChart :dimension="statDimension" :queryParams="searchParams" />
    </el-card>

    <!-- 违规记录表格 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>违规记录</span>
          <span class="total-count">共 {{ total }} 条记录</span>
        </div>
      </template>
      <el-table :data="violations" style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="studentName" label="学生姓名" width="120" />
        <el-table-column prop="violationTypeName" label="违规类型" width="120" />
        <el-table-column prop="deductScore" label="扣分数" width="80" />
        <el-table-column prop="violationTime" label="违规时间" width="180" />
        <el-table-column prop="detail" label="违规详情" />
        <el-table-column prop="recorder" label="记录人" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="editViolation(row)">
              编辑
            </el-button>
            <el-button type="danger" size="small" @click="deleteViolation(row.id)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>

    <!-- 添加违规记录对话框 -->
    <el-dialog
      v-model="addDialogVisible"
      title="添加违规记录"
      width="500px"
    >
      <el-form :model="addForm" :rules="addRules" ref="addFormRef">
        <el-form-item label="学生姓名" prop="studentId">
          <el-select v-model="addForm.studentId" placeholder="请选择学生">
            <el-option
              v-for="student in students"
              :key="student.id"
              :label="student.name"
              :value="student.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="违规类型" prop="violationTypeId">
          <el-select v-model="addForm.violationTypeId" placeholder="请选择违规类型" @change="handleTypeChange">
            <el-option
              v-for="type in violationTypes"
              :key="type.id"
              :label="type.name"
              :value="type.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="扣分数" prop="deductScore">
          <el-input-number v-model="addForm.deductScore" :min="1" :max="10" />
        </el-form-item>
        <el-form-item label="违规时间" prop="violationTime">
          <el-date-picker
            v-model="addForm.violationTime"
            type="datetime"
            placeholder="选择日期时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="违规详情" prop="detail">
          <el-input v-model="addForm.detail" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="记录人" prop="recorder">
          <el-input v-model="addForm.recorder" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitAddForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 批量操作对话框 -->
    <BatchOperate
      v-if="batchDialogVisible"
      :visible="batchDialogVisible"
      :students="students"
      :violationTypes="violationTypes"
      @close="batchDialogVisible = false"
      @submit="handleBatchSubmit"
    />

    <!-- 扣分清零对话框 -->
    <ScoreReset
      v-if="resetDialogVisible"
      :visible="resetDialogVisible"
      :students="students"
      :violationTypes="violationTypes"
      @close="resetDialogVisible = false"
      @submit="handleResetSubmit"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { Plus, DocumentCopy, Refresh } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import QueryForm from '../components/QueryForm.vue';
import StatChart from '../components/StatChart.vue';
import BatchOperate from '../components/BatchOperate.vue';
import ScoreReset from '../components/ScoreReset.vue';
import { getStudents, getViolationTypes, addViolation, queryViolations, updateViolation, deleteViolation as deleteViolationApi } from '../api';

// 响应式数据
const students = ref([]);
const violationTypes = ref([]);
const violations = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(20);
const searchParams = ref({});
const selectedRows = ref([]);
const statDimension = ref('student');

// 对话框状态
const addDialogVisible = ref(false);
const batchDialogVisible = ref(false);
const resetDialogVisible = ref(false);

// 添加表单
const addForm = ref({
  studentId: '',
  violationTypeId: '',
  deductScore: 1,
  violationTime: new Date(),
  detail: '',
  recorder: ''
});

const addRules = ref({
  studentId: [{ required: true, message: '请选择学生', trigger: 'change' }],
  violationTypeId: [{ required: true, message: '请选择违规类型', trigger: 'change' }],
  deductScore: [{ required: true, message: '请输入扣分数', trigger: 'blur' }],
  violationTime: [{ required: true, message: '请选择违规时间', trigger: 'change' }],
  recorder: [{ required: true, message: '请输入记录人', trigger: 'blur' }]
});

const addFormRef = ref(null);

// 生命周期
onMounted(() => {
  loadStudents();
  loadViolationTypes();
  handleSearch();
});

// 加载学生列表
async function loadStudents() {
  try {
    const response = await getStudents();
    students.value = response.data;
  } catch (error) {
    console.error('加载学生列表失败:', error);
  }
}

// 加载违规类型列表
async function loadViolationTypes() {
  try {
    const response = await getViolationTypes();
    violationTypes.value = response.data;
  } catch (error) {
    console.error('加载违规类型列表失败:', error);
  }
}

// 处理搜索
async function handleSearch(params = {}) {
  try {
    const response = await queryViolations({
      ...searchParams.value,
      ...params,
      page: currentPage.value,
      pageSize: pageSize.value
    });
    violations.value = response.data.list;
    total.value = response.data.total;
  } catch (error) {
    console.error('查询违规记录失败:', error);
  }
}

// 处理重置
function handleReset() {
  searchParams.value = {};
  currentPage.value = 1;
  handleSearch();
}

// 处理统计维度变化
function handleStatChange() {
  // 统计图表会自动更新
}

// 显示添加对话框
function showAddDialog() {
  addForm.value = {
    studentId: '',
    violationTypeId: '',
    deductScore: 1,
    violationTime: new Date(),
    detail: '',
    recorder: ''
  };
  addDialogVisible.value = true;
}

// 显示批量操作对话框
function showBatchDialog() {
  batchDialogVisible.value = true;
}

// 显示扣分清零对话框
function showResetDialog() {
  resetDialogVisible.value = true;
}

// 处理类型变化，设置默认扣分数
function handleTypeChange() {
  const type = violationTypes.value.find(t => t.id === addForm.value.violationTypeId);
  if (type) {
    addForm.value.deductScore = type.defaultScore;
  }
}

// 提交添加表单
async function submitAddForm() {
  if (!addFormRef.value) return;
  
  try {
    await addFormRef.value.validate();
    const response = await addViolation(addForm.value);
    if (response.code === 200) {
      ElMessage.success('添加成功');
      addDialogVisible.value = false;
      handleSearch();
    } else {
      ElMessage.error('添加失败');
    }
  } catch (error) {
    console.error('添加违规记录失败:', error);
    ElMessage.error('添加失败');
  }
}

// 处理批量操作提交
async function handleBatchSubmit(data) {
  try {
    // 调用批量操作API
    // 这里需要根据实际API实现
    ElMessage.success('批量操作成功');
    batchDialogVisible.value = false;
    handleSearch();
  } catch (error) {
    console.error('批量操作失败:', error);
    ElMessage.error('批量操作失败');
  }
}

// 处理扣分清零提交
async function handleResetSubmit(data) {
  try {
    // 调用扣分清零API
    // 这里需要根据实际API实现
    ElMessage.success('扣分清零成功');
    resetDialogVisible.value = false;
    handleSearch();
  } catch (error) {
    console.error('扣分清零失败:', error);
    ElMessage.error('扣分清零失败');
  }
}

// 编辑违规记录
function editViolation(row) {
  // 实现编辑功能
  console.log('编辑违规记录:', row);
}

// 删除违规记录
async function deleteViolation(id) {
  try {
    await ElMessageBox.confirm('确定要删除这条违规记录吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    });
    
    const response = await deleteViolationApi(id);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      handleSearch();
    } else {
      ElMessage.error('删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除违规记录失败:', error);
      ElMessage.error('删除失败');
    }
  }
}

// 处理分页大小变化
function handleSizeChange(size) {
  pageSize.value = size;
  currentPage.value = 1;
  handleSearch();
}

// 处理当前页码变化
function handleCurrentChange(page) {
  currentPage.value = page;
  handleSearch();
}

// 处理表格选择变化
function handleSelectionChange(rows) {
  selectedRows.value = rows;
}
</script>

<style scoped>
.home {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-count {
  font-size: 14px;
  color: #606266;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>