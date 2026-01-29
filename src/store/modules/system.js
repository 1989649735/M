import { defineStore } from 'pinia';
import { getSettings } from '../../api';

// 系统状态管理
export const useSystemStore = defineStore('system', {
  state: () => ({
    // 系统配置
    settings: {
      autoBackup: true,
      backupInterval: 24,
      keepBackupDays: 30
    },
    // 加载状态
    loading: false,
    // 错误信息
    error: null,
    // 当前用户
    currentUser: '管理员'
  }),

  getters: {
    isLoading: (state) => state.loading,
    hasError: (state) => !!state.error
  },

  actions: {
    // 设置加载状态
    setLoading(loading) {
      this.loading = loading;
    },

    // 设置错误信息
    setError(error) {
      this.error = error;
    },

    // 清除错误信息
    clearError() {
      this.error = null;
    },

    // 加载系统配置
    async loadSettings() {
      try {
        this.setLoading(true);
        this.clearError();
        const response = await getSettings();
        if (response.code === 200 && response.data) {
          this.settings = {
            autoBackup: response.data.autoBackup,
            backupInterval: Math.round(response.data.backupInterval / (1000 * 60 * 60)),
            keepBackupDays: response.data.keepBackupDays
          };
        }
      } catch (error) {
        this.setError('加载系统配置失败');
        console.error('加载系统配置失败:', error);
      } finally {
        this.setLoading(false);
      }
    },

    // 更新系统配置
    updateSettings(settings) {
      this.settings = { ...this.settings, ...settings };
    }
  }
});

// 违规记录状态管理
export const useViolationStore = defineStore('violation', {
  state: () => ({
    // 查询参数
    queryParams: {
      studentId: '',
      violationTypeId: '',
      deductScore: 0,
      violationTime: null,
      detail: ''
    },
    // 统计维度
    statDimension: 'student',
    // 选中的违规记录
    selectedRecords: []
  }),

  actions: {
    // 更新查询参数
    updateQueryParams(params) {
      this.queryParams = { ...this.queryParams, ...params };
    },

    // 重置查询参数
    resetQueryParams() {
      this.queryParams = {
        studentId: '',
        violationTypeId: '',
        deductScore: 0,
        violationTime: null,
        detail: ''
      };
    },

    // 设置统计维度
    setStatDimension(dimension) {
      this.statDimension = dimension;
    },

    // 设置选中的记录
    setSelectedRecords(records) {
      this.selectedRecords = records;
    },

    // 清空选中的记录
    clearSelectedRecords() {
      this.selectedRecords = [];
    }
  }
});