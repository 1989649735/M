<template>
  <div id="app">
    <el-container style="height: 100vh;">
      <!-- 左侧菜单栏 -->
      <el-aside width="200px" style="background-color: #2c3e50;">
        <div class="logo" style="color: white; text-align: center; padding: 20px 0; font-size: 18px; font-weight: bold;">
          违规行为管理系统
        </div>
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          background-color="#2c3e50"
          text-color="white"
          active-text-color="#409eff"
          router
        >
          <el-menu-item index="/">
            <el-icon><HomeFilled /></el-icon>
            <span>违规记录</span>
          </el-menu-item>
          <el-menu-item index="/setting">
            <el-icon><Setting /></el-icon>
            <span>系统设置</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <!-- 右侧主内容区 -->
      <el-container>
        <!-- 顶部导航栏 -->
        <el-header style="background-color: white; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); display: flex; justify-content: space-between; align-items: center; padding: 0 20px;">
          <h1 style="margin: 0; font-size: 20px; color: #333;">{{ currentTitle }}</h1>
          <div>
            <el-dropdown>
              <el-button type="primary" icon="Setting" circle>
                <el-icon><Setting /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleBackup">
                    <el-icon><Download /></el-icon>
                    <span>备份数据</span>
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleRestore">
                    <el-icon><Upload /></el-icon>
                    <span>恢复数据</span>
                  </el-dropdown-item>
                  <el-dropdown-item @click="handleAbout">
                    <el-icon><InfoFilled /></el-icon>
                    <span>关于系统</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <!-- 内容区域 -->
        <el-main style="padding: 20px; background-color: #f5f7fa;">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import axios from 'axios';

// 导入 Element Plus 图标
import { HomeFilled, Setting, Download, Upload, InfoFilled } from '@element-plus/icons-vue';

const route = useRoute();
const router = useRouter();

// 当前激活的菜单
const activeMenu = computed(() => {
  return route.path || '/';
});

// 当前页面标题
const currentTitle = computed(() => {
  return route.meta.title || '班级学生违规行为管理系统';
});

// 处理备份数据
const handleBackup = async () => {
  try {
    const response = await axios.get('/api/setting/backup');
    if (response.data.success) {
      ElMessage.success('数据备份成功');
    } else {
      ElMessage.error('数据备份失败');
    }
  } catch (error) {
    ElMessage.error('备份操作失败');
  }
};

// 处理恢复数据
const handleRestore = async () => {
  try {
    const { value } = await ElMessageBox.confirm(
      '恢复数据将覆盖当前所有数据，确定要继续吗？',
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );

    if (value) {
      const response = await axios.post('/api/setting/restore');
      if (response.data.success) {
        ElMessage.success('数据恢复成功，请刷新页面');
        // 刷新页面
        window.location.reload();
      } else {
        ElMessage.error('数据恢复失败');
      }
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('恢复操作失败');
    }
  }
};

// 处理关于系统
const handleAbout = () => {
  ElMessageBox.alert(
    '班级学生违规行为管理系统 v1.0.0\n\n本地加密存储，安全可靠\n支持批量导入导出\n数据自动备份\n多维度统计分析',
    '关于系统',
    {
      confirmButtonText: '确定',
    }
  );
};
</script>

<style>
#app {
  min-height: 100vh;
  background-color: #f5f7fa;
}

.el-menu-vertical-demo:not(.el-menu--collapse) {
  width: 200px;
  min-height: 400px;
}

.el-header {
  height: 60px;
  line-height: 60px;
}

.el-main {
  padding: 20px;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>