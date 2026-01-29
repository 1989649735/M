<template>
  <div class="setting">
    <!-- 头部 -->
    <div class="header">
      <h1>系统设置</h1>
    </div>

    <!-- 标签页 -->
    <el-tabs v-model="activeTab" type="card">
      <!-- 学生管理 -->
      <el-tab-pane label="学生管理" name="student">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>学生列表</span>
              <el-button type="primary" @click="showAddStudentDialog">
                <el-icon><plus /></el-icon>
                添加学生
              </el-button>
            </div>
          </template>
          <el-table :data="students" style="width: 100%">
            <el-table-column prop="id" label="ID" width="120" />
            <el-table-column prop="name" label="学生姓名" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="editStudent(row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteStudent(row.id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 违规类型管理 -->
      <el-tab-pane label="违规类型管理" name="type">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>违规类型列表</span>
              <el-button type="primary" @click="showAddTypeDialog">
                <el-icon><plus /></el-icon>
                添加违规类型
              </el-button>
            </div>
          </template>
          <el-table :data="violationTypes" style="width: 100%">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="类型名称" />
            <el-table-column prop="defaultScore" label="默认扣分" width="100" />
            <el-table-column prop="createTime" label="创建时间" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="editType(row)">
                  编辑
                </el-button>
                <el-button type="danger" size="small" @click="deleteType(row.id)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 系统配置 -->
      <el-tab-pane label="系统配置" name="system">
        <el-card shadow="hover">
          <template #header>
            <span>系统配置</span>
          </template>
          <el-form :model="systemSettings" :rules="systemRules" ref="systemFormRef">
            <el-form-item label="自动备份" prop="autoBackup">
              <el-switch v-model="systemSettings.autoBackup" />
            </el-form-item>
            <el-form-item label="备份间隔（小时）" prop="backupInterval">
              <el-input-number v-model="systemSettings.backupInterval" :min="1" :max="72" />
            </el-form-item>
            <el-form-item label="备份保留天数" prop="keepBackupDays">
              <el-input-number v-model="systemSettings.keepBackupDays" :min="1" :max="90" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSystemSettings">保存配置</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <!-- 数据备份 -->
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>数据备份</span>
              <el-button type="success" @click="createBackup">
                <el-icon><download /></el-icon>
                手动备份
              </el-button>
            </div>
          </template>
          <el-table :data="backups" style="width: 100%">
            <el-table-column prop="fileName" label="备份文件名" />
            <el-table-column prop="size" label="大小" width="100" />
            <el-table-column prop="mtime" label="备份时间" width="180" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="restoreBackup(row.fileName)">
                  恢复
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>

      <!-- 操作日志 -->
      <el-tab-pane label="操作日志" name="log">
        <el-card shadow="hover">
          <template #header>
            <span>操作日志</span>
          </template>
          <el-table :data="logs" style="width: 100%">
            <el-table-column prop="time" label="操作时间" width="180" />
            <el-table-column prop="operator" label="操作人" width="120" />
            <el-table-column prop="action" label="操作类型" width="120" />
            <el-table-column prop="detail" label="操作详情" />
            <el-table-column prop="success" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="row.success ? 'success' : 'danger'">
                  {{ row.success ? '成功' : '失败' }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
          <el-pagination
            v-model:current-page="logPage"
            v-model:page-size="logPageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="logTotal"
            @size-change="handleLogSizeChange"
            @current-change="handleLogCurrentChange"
          />
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <!-- 添加学生对话框 -->
    <el-dialog
      v-model="addStudentDialogVisible"
      :title="editingStudent ? '编辑学生' : '添加学生'"
      width="400px"
    >
      <el-form :model="studentForm" :rules="studentRules" ref="studentFormRef">
        <el-form-item label="学生姓名" prop="name">
          <el-input v-model="studentForm.name" placeholder="请输入学生姓名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addStudentDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitStudentForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加违规类型对话框 -->
    <el-dialog
      v-model="addTypeDialogVisible"
      :title="editingType ? '编辑违规类型' : '添加违规类型'"
      width="400px"
    >
      <el-form :model="typeForm" :rules="typeRules" ref="typeFormRef">
        <el-form-item label="类型名称" prop="name">
          <el-input v-model="typeForm.name" placeholder="请输入违规类型名称" />
        </el-form-item>
        <el-form-item label="默认扣分" prop="defaultScore">
          <el-input-number v-model="typeForm.defaultScore" :min="1" :max="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addTypeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTypeForm">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus, Download } from '@element-plus/icons-vue';
import { getStudents, addStudent, updateStudent, deleteStudent as deleteStudentApi, getViolationTypes, addType, updateType as updateTypeApi, deleteType as deleteTypeApi, getSettings, updateSettings, getBackupList, createBackup as createBackupApi, restoreBackup as restoreBackupApi, getLogs } from '../api';

// 响应式数据
const activeTab = ref('student');
const students = ref([]);
const violationTypes = ref([]);
const systemSettings = ref({
  autoBackup: true,
  backupInterval: 24,
  keepBackupDays: 30
});
const backups = ref([]);
const logs = ref([]);
const logPage = ref(1);
const logPageSize = ref(20);
const logTotal = ref(0);

// 对话框状态
const addStudentDialogVisible = ref(false);
const addTypeDialogVisible = ref(false);

// 编辑状态
const editingStudent = ref(null);
const editingType = ref(null);

// 表单
const studentForm = ref({ name: '' });
const typeForm = ref({ name: '', defaultScore: 1 });

// 表单规则
const studentRules = ref({ name: [{ required: true, message: '请输入学生姓名', trigger: 'blur' }] });
const typeRules = ref({
  name: [{ required: true, message: '请输入类型名称', trigger: 'blur' }],
  defaultScore: [{ required: true, message: '请输入默认扣分', trigger: 'blur' }]
});
const systemRules = ref({
  backupInterval: [{ required: true, message: '请输入备份间隔', trigger: 'blur' }],
  keepBackupDays: [{ required: true, message: '请输入备份保留天数', trigger: 'blur' }]
});

// 表单引用
const studentFormRef = ref(null);
const typeFormRef = ref(null);
const systemFormRef = ref(null);

// 生命周期
onMounted(() => {
  loadStudents();
  loadViolationTypes();
  loadSystemSettings();
  loadBackups();
  loadLogs();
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

// 加载系统配置
async function loadSystemSettings() {
  try {
    const response = await getSettings();
    if (response.data) {
      systemSettings.value = {
        autoBackup: response.data.autoBackup,
        backupInterval: Math.round(response.data.backupInterval / (1000 * 60 * 60)),
        keepBackupDays: response.data.keepBackupDays
      };
    }
  } catch (error) {
    console.error('加载系统配置失败:', error);
  }
}

// 加载备份列表
async function loadBackups() {
  try {
    const response = await getBackupList();
    backups.value = response.data;
  } catch (error) {
    console.error('加载备份列表失败:', error);
  }
}

// 加载日志列表
async function loadLogs() {
  try {
    const response = await getLogs({
      page: logPage.value,
      pageSize: logPageSize.value
    });
    logs.value = response.data.logs;
    logTotal.value = response.data.total;
  } catch (error) {
    console.error('加载日志列表失败:', error);
  }
}

// 显示添加学生对话框
function showAddStudentDialog() {
  editingStudent.value = null;
  studentForm.value = { name: '' };
  addStudentDialogVisible.value = true;
}

// 编辑学生
function editStudent(student) {
  editingStudent.value = student;
  studentForm.value = { name: student.name };
  addStudentDialogVisible.value = true;
}

// 提交学生表单
async function submitStudentForm() {
  if (!studentFormRef.value) return;
  
  try {
    await studentFormRef.value.validate();
    let response;
    
    if (editingStudent.value) {
      // 更新学生
      response = await updateStudent(editingStudent.value.id, studentForm.value.name);
    } else {
      // 添加学生
      response = await addStudent(studentForm.value.name);
    }
    
    if (response.code === 200) {
      ElMessage.success(editingStudent.value ? '编辑成功' : '添加成功');
      addStudentDialogVisible.value = false;
      loadStudents();
    } else {
      ElMessage.error('操作失败');
    }
  } catch (error) {
    console.error('操作学生失败:', error);
    ElMessage.error('操作失败');
  }
}

// 删除学生
async function deleteStudent(id) {
  try {
    await ElMessageBox.confirm('确定要删除这个学生吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    });
    
    const response = await deleteStudentApi(id);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      loadStudents();
    } else {
      ElMessage.error('删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除学生失败:', error);
      ElMessage.error('删除失败');
    }
  }
}

// 显示添加违规类型对话框
function showAddTypeDialog() {
  editingType.value = null;
  typeForm.value = { name: '', defaultScore: 1 };
  addTypeDialogVisible.value = true;
}

// 编辑违规类型
function editType(type) {
  editingType.value = type;
  typeForm.value = { name: type.name, defaultScore: type.defaultScore };
  addTypeDialogVisible.value = true;
}

// 提交违规类型表单
async function submitTypeForm() {
  if (!typeFormRef.value) return;
  
  try {
    await typeFormRef.value.validate();
    let response;
    
    if (editingType.value) {
      // 更新违规类型
      response = await updateTypeApi(editingType.value.id, typeForm.value.name, typeForm.value.defaultScore);
    } else {
      // 添加违规类型
      response = await addType(typeForm.value.name, typeForm.value.defaultScore);
    }
    
    if (response.code === 200) {
      ElMessage.success(editingType.value ? '编辑成功' : '添加成功');
      addTypeDialogVisible.value = false;
      loadViolationTypes();
    } else {
      ElMessage.error('操作失败');
    }
  } catch (error) {
    console.error('操作违规类型失败:', error);
    ElMessage.error('操作失败');
  }
}

// 删除违规类型
async function deleteType(id) {
  try {
    await ElMessageBox.confirm('确定要删除这个违规类型吗？', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    });
    
    const response = await deleteTypeApi(id);
    if (response.code === 200) {
      ElMessage.success('删除成功');
      loadViolationTypes();
    } else {
      ElMessage.error('删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除违规类型失败:', error);
      ElMessage.error('删除失败');
    }
  }
}

// 保存系统配置
async function saveSystemSettings() {
  if (!systemFormRef.value) return;
  
  try {
    await systemFormRef.value.validate();
    const response = await updateSettings({
      autoBackup: systemSettings.value.autoBackup,
      backupInterval: systemSettings.value.backupInterval * 60 * 60 * 1000,
      keepBackupDays: systemSettings.value.keepBackupDays
    });
    
    if (response.code === 200) {
      ElMessage.success('保存成功');
    } else {
      ElMessage.error('保存失败');
    }
  } catch (error) {
    console.error('保存系统配置失败:', error);
    ElMessage.error('保存失败');
  }
}

// 创建备份
async function createBackup() {
  try {
    const response = await createBackupApi();
    if (response.code === 200) {
      ElMessage.success('备份成功');
      loadBackups();
    } else {
      ElMessage.error('备份失败');
    }
  } catch (error) {
    console.error('创建备份失败:', error);
    ElMessage.error('备份失败');
  }
}

// 恢复备份
async function restoreBackup(backupFile) {
  try {
    await ElMessageBox.confirm('确定要恢复这个备份吗？这将覆盖当前数据', '恢复确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    const response = await restoreBackupApi(backupFile);
    if (response.code === 200) {
      ElMessage.success('恢复成功');
      loadBackups();
      // 重新加载所有数据
      loadStudents();
      loadViolationTypes();
      loadSystemSettings();
    } else {
      ElMessage.error('恢复失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('恢复备份失败:', error);
      ElMessage.error('恢复失败');
    }
  }
}

// 处理日志分页大小变化
function handleLogSizeChange(size) {
  logPageSize.value = size;
  logPage.value = 1;
  loadLogs();
}

// 处理日志当前页码变化
function handleLogCurrentChange(page) {
  logPage.value = page;
  loadLogs();
}
</script>

<style scoped>
.setting {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>