<template>
  <div class="stat-chart">
    <div ref="chartRef" class="chart-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import * as echarts from 'echarts';
import { statViolations } from '../api';

const props = defineProps({
  dimension: {
    type: String,
    default: 'student'
  },
  queryParams: {
    type: Object,
    default: () => {}
  }
});

const chartRef = ref(null);
let chartInstance = null;

// 初始化图表
onMounted(() => {
  initChart();
  loadStatData();
});

// 监听维度变化
watch(
  () => props.dimension,
  () => {
    loadStatData();
  }
);

// 监听查询参数变化
watch(
  () => props.queryParams,
  () => {
    loadStatData();
  },
  { deep: true }
);

// 初始化图表实例
function initChart() {
  if (chartRef.value) {
    chartInstance = echarts.init(chartRef.value);
    
    // 监听窗口大小变化，自动调整图表大小
    window.addEventListener('resize', () => {
      chartInstance.resize();
    });
  }
}

// 加载统计数据
async function loadStatData() {
  try {
    const response = await statViolations(props.dimension, props.queryParams);
    if (response.code === 200 && response.data) {
      updateChart(response.data);
    }
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
}

// 更新图表
function updateChart(statData) {
  if (!chartInstance || !statData.chartData) return;
  
  const { xAxis, series, title } = statData.chartData;
  
  const option = {
    title: {
      text: title,
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'category',
      data: xAxis,
      axisLabel: {
        rotate: 45
      }
    },
    yAxis: {
      type: 'value',
      name: '扣分'
    },
    series: [{
      data: series,
      type: 'bar',
      showBackground: true,
      backgroundStyle: {
        color: 'rgba(180, 180, 180, 0.2)'
      }
    }]
  };
  
  chartInstance.setOption(option);
}
</script>

<style scoped>
.stat-chart {
  width: 100%;
  height: 400px;
}

.chart-container {
  width: 100%;
  height: 100%;
}
</style>