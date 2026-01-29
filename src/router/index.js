import { createRouter, createWebHistory } from 'vue-router';
import Home from '../pages/Home.vue';
import Setting from '../pages/Setting.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: Home,
      meta: {
        title: '首页'
      }
    },
    {
      path: '/setting',
      name: 'Setting',
      component: Setting,
      meta: {
        title: '系统设置'
      }
    }
  ]
});

// 路由守卫，设置页面标题
router.beforeEach((to, from, next) => {
  document.title = to.meta.title ? `${to.meta.title} - 班级学生违规行为管理系统` : '班级学生违规行为管理系统';
  next();
});

export default router;