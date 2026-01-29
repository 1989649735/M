<template>
  <div class="query-form">
    <el-form :model="queryForm" label-width="100px" inline>
      <el-form-item label="学生姓名">
        <el-select v-model="queryForm.studentId" placeholder="请选择学生">
          <el-option
            v-for="student in students"
            :key="student.id"
            :label="student.name"
            :value="student.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="违规类型">
        <el-select v-model="queryForm.violationTypeId" placeholder="请选择违规类型">
          <el-option
            v-for="type in violationTypes"
            :key="type.id"
            :label="type.name"
            :value="type.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="扣分数">
        <el-input-number v-model="queryForm.deductScore" :min="1" :max="10" />
      </el-form-item>
      <el-form-item label="违规时间">
        <el-date-picker v-model="queryForm.violationTime" type="datetime" placeholder="选择日期时间" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getStudents, getViolationTypes } from '../api';

const emit = defineEmits(['search', 'reset']);

const queryForm = reactive({
  studentId: '',
  violationTypeId: '',
  deductScore: 0,
  violationTime: null,
  detail: ''
});

const students = ref([]);
const violationTypes = ref([]);

// 加载学生和违规类型
onMounted(() => {
  loadStudents();
  loadViolationTypes();
});

async function loadStudents() {
  try {
    const response = await getStudents();
    if (response.code === 200) {
      students.value = response.data;
    }
  } catch (error) {
    console.error('加载学生列表失败:', error);
  }
}

async function loadViolationTypes() {
  try {
    const response = await getViolationTypes();
    if (response.code === 200) {
      violationTypes.value = response.data;
    }
  } catch (error) {
    console.error('加载违规类型列表失败:', error);
  }
}

const handleSearch = () => {
  emit('search', queryForm);
};

const handleReset = () => {
  Object.assign(queryForm, {
    studentId: '',
    violationTypeId: '',
    deductScore: 0,
    violationTime: null,
    detail: ''
  });
  emit('reset');
};
</script>

<style scoped>
.query-form {
  margin-bottom: 20px;
}

.el-form {
  margin-bottom: 15px;
}

.el-form-item {
  margin-right: 10px;
}
</style>