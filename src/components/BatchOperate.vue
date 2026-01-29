<template>
  <el-dialog
    v-model="dialogVisible"
    title="批量操作"
    width="600px"
  >
    <el-tabs v-model="activeTab">
      <!-- 批量添加 -->
      <el-tab-pane label="批量添加违规记录" name="add">
        <el-form :model="batchAddForm" :rules="batchAddRules" ref="batchAddFormRef">
          <el-form-item label="学生" prop="studentIds">
            <el-select
              v-model="batchAddForm.studentIds"
              multiple
              placeholder="请选择学生"
              style="width: 100%"
            >
              <el-option
                v-for="student in students"
                :key="student.id"
                :label="student.name"
                :value="student.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="违规类型" prop="violationTypeId">
            <el-select v-model="batchAddForm.violationTypeId" placeholder="请选择违规类型" style="width: 100%" @change="handleTypeChange">
              <el-option
                v-for="type in violationTypes"
                :key="type.id"
                :label="type.name"
                :value="type.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="扣分数" prop="deductScore">
            <el-input-number v-model="batchAddForm.deductScore" :min="1" :max="10" style="width: 100%" />
          </el-form-item>
          <el-form-item label="违规时间" prop="violationTime">
            <el-date-picker
              v-model="batchAddForm.violationTime"
              type="datetime"
              placeholder="选择日期时间"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="违规详情" prop="detail">
            <el-input v-model="batchAddForm.detail" type="textarea" rows="3" />
          </el-form-item>
          <el-form-item label="记录人" prop="recorder">
            <el-input v-model="batchAddForm.recorder" placeholder="请输入记录人" />
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <!-- 批量修改 -->
      <el-tab-pane label="批量修改违规记录" name="edit">
        <el-form :model="batchEditForm" :rules="batchEditRules" ref="batchEditFormRef">
          <el-form-item label="扣分数" prop="deductScore">
            <el-input-number v-model="batchEditForm.deductScore" :min="1" :max="10" style="width: 100%" />
          </el-form-item>
          <el-form-item label="记录人" prop="recorder">
            <el-input v-model="batchEditForm.recorder" placeholder="请输入记录人" />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, defineProps, defineEmits, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { batchAddViolations, batchEditViolations } from '../api';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  students: {
    type: Array,
    default: () => []
  },
  violationTypes: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['close', 'submit']);

const dialogVisible = ref(props.visible);
const activeTab = ref('add');

// 批量添加表单
const batchAddForm = reactive({
  studentIds: [],
  violationTypeId: '',
  deductScore: 1,
  violationTime: new Date(),
  detail: '',
  recorder: ''
});

const batchAddRules = reactive({
  studentIds: [{ required: true, message: '请选择学生', trigger: 'change' }],
  violationTypeId: [{ required: true, message: '请选择违规类型', trigger: 'change' }],
  deductScore: [{ required: true, message: '请输入扣分数', trigger: 'blur' }],
  violationTime: [{ required: true, message: '请选择违规时间', trigger: 'change' }],
  recorder: [{ required: true, message: '请输入记录人', trigger: 'blur' }]
});

// 批量修改表单
const batchEditForm = reactive({
  recordIds: [],
  deductScore: 0,
  recorder: ''
});

const batchEditRules = reactive({
  deductScore: [{ required: true, message: '请输入扣分数', trigger: 'blur' }]
});

// 表单引用
const batchAddFormRef = ref(null);
const batchEditFormRef = ref(null);

// 处理类型变化，设置默认扣分数
function handleTypeChange() {
  const type = props.violationTypes.find(t => t.id === batchAddForm.violationTypeId);
  if (type) {
    batchAddForm.deductScore = type.defaultScore;
  }
}

// 处理关闭
function handleClose() {
  emit('close');
}

// 处理提交
async function handleSubmit() {
  try {
    if (activeTab.value === 'add') {
      // 批量添加
      if (!batchAddFormRef.value) return;
      await batchAddFormRef.value.validate();
      const response = await batchAddViolations(batchAddForm);
      if (response.code === 200) {
        ElMessage.success('批量添加成功');
        emit('submit', response.data);
        emit('close');
      } else {
        ElMessage.error('批量添加失败');
      }
    } else {
      // 批量修改
      if (!batchEditFormRef.value) return;
      await batchEditFormRef.value.validate();
      const response = await batchEditViolations(batchEditForm);
      if (response.code === 200) {
        ElMessage.success('批量修改成功');
        emit('submit', response.data);
        emit('close');
      } else {
        ElMessage.error('批量修改失败');
      }
    }
  } catch (error) {
    console.error('批量操作失败:', error);
    ElMessage.error('批量操作失败');
  }
}

// 监听visible属性变化
watch(
  () => props.visible,
  (newValue) => {
    dialogVisible.value = newValue;
  }
);
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}
</style>