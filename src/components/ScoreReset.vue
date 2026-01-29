<template>
  <el-dialog
    v-model="dialogVisible"
    title="扣分清零"
    width="600px"
  >
    <el-form :model="resetForm" :rules="resetRules" ref="resetFormRef">
      <el-form-item label="清零维度" prop="dimension">
        <el-select v-model="resetForm.dimension" placeholder="请选择清零维度" @change="handleDimensionChange">
          <el-option label="按学生" value="student" />
          <el-option label="按类型" value="type" />
          <el-option label="按时间" value="time" />
        </el-select>
      </el-form-item>

      <!-- 学生选择 -->
      <el-form-item v-if="resetForm.dimension === 'student'" label="学生" prop="targetIds">
        <el-select
          v-model="resetForm.targetIds"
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

      <!-- 类型选择 -->
      <el-form-item v-if="resetForm.dimension === 'type'" label="违规类型" prop="targetIds">
        <el-select
          v-model="resetForm.targetIds"
          multiple
          placeholder="请选择违规类型"
          style="width: 100%"
        >
          <el-option
            v-for="type in violationTypes"
            :key="type.id"
            :label="type.name"
            :value="type.id"
          />
        </el-select>
      </el-form-item>

      <!-- 时间范围选择 -->
      <template v-if="resetForm.dimension === 'time'">
        <el-form-item label="开始时间" prop="startTime">
          <el-date-picker
            v-model="resetForm.startTime"
            type="datetime"
            placeholder="选择开始时间"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="结束时间" prop="endTime">
          <el-date-picker
            v-model="resetForm.endTime"
            type="datetime"
            placeholder="选择结束时间"
            style="width: 100%"
          />
        </el-form-item>
      </template>

      <el-form-item label="保留记录" prop="keepRecord">
        <el-switch v-model="resetForm.keepRecord" />
        <span class="form-hint">（选择"是"将保留记录但扣分数置为0，选择"否"将删除记录）</span>
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="danger" @click="handleSubmit">确定清零</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, defineProps, defineEmits, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { resetScores } from '../api';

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

// 清零表单
const resetForm = reactive({
  dimension: 'student',
  targetIds: [],
  startTime: null,
  endTime: null,
  keepRecord: false
});

const resetRules = reactive({
  dimension: [{ required: true, message: '请选择清零维度', trigger: 'change' }],
  targetIds: [{ required: true, message: '请选择目标', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
});

// 表单引用
const resetFormRef = ref(null);

// 处理维度变化
function handleDimensionChange() {
  // 重置相关字段
  resetForm.targetIds = [];
  resetForm.startTime = null;
  resetForm.endTime = null;
}

// 处理关闭
function handleClose() {
  emit('close');
}

// 处理提交
async function handleSubmit() {
  try {
    await ElMessageBox.confirm('确定要执行扣分清零操作吗？', '操作确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    if (!resetFormRef.value) return;
    await resetFormRef.value.validate();

    const response = await resetScores(resetForm);
    if (response.code === 200) {
      ElMessage.success('清零成功');
      emit('submit', response.data);
      emit('close');
    } else {
      ElMessage.error('清零失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('清零失败:', error);
      ElMessage.error('清零失败');
    }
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

.form-hint {
  font-size: 12px;
  color: #909399;
  margin-left: 10px;
}
</style>