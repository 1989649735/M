import axios from 'axios';
import { ElMessage } from 'element-plus';

// 创建axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_PREFIX || '/api',
  timeout: 10000
});

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 可以在这里添加token等认证信息
    return config;
  },
  error => {
    console.error('请求错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data;
    return res;
  },
  error => {
    console.error('响应错误:', error);
    ElMessage.error('网络错误，请稍后重试');
    return Promise.reject(error);
  }
);

// 学生管理API
export const getStudents = () => service.get('/student');
export const addStudent = (name) => service.post('/student', { name });
export const updateStudent = (id, name) => service.put(`/student/${id}`, { name });
export const deleteStudent = (id) => service.delete(`/student/${id}`);

// 违规类型API
export const getViolationTypes = () => service.get('/type');
export const addType = (name, defaultScore) => service.post('/type', { name, defaultScore });
export const updateType = (id, name, defaultScore) => service.put(`/type/${id}`, { name, defaultScore });
export const deleteType = (id) => service.delete(`/type/${id}`);

// 违规记录API
export const addViolation = (data) => service.post('/violation', data);
export const updateViolation = (id, data) => service.put(`/violation/${id}`, data);
export const deleteViolation = (id) => service.delete(`/violation/${id}`);
export const queryViolations = (params) => service.post('/violation/query', params);
export const statViolations = (dimension, queryParams) => service.post('/violation/stat', { dimension, queryParams });

// 批量操作API
export const batchAddViolations = (data) => service.post('/batch/add', data);
export const batchEditViolations = (data) => service.post('/batch/edit', data);

// 扣分清零API
export const resetScores = (data) => service.post('/reset', data);

// 系统设置API
export const getSettings = () => service.get('/setting');
export const updateSettings = (settings) => service.put('/setting', settings);
export const getBackupList = () => service.get('/setting/backup');
export const createBackup = () => service.post('/setting/backup');
export const restoreBackup = (backupFile) => service.post('/setting/restore', { backupFile });

// 操作日志API
export const getLogs = (params) => service.get('/log', { params });

export default service;