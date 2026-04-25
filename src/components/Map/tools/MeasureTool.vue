<template>
  <div class="map-tools-sidebar">
    <div :class="['tools-wrapper', { 'is-expanded': isExpanded }]">
      <div class="tools-header" @click="isExpanded = !isExpanded">
        <el-icon><Tools /></el-icon>
        <span v-if="isExpanded" class="title-text">测量</span>
      </div>

      <transition name="el-zoom-in-hover">
        <div v-show="isExpanded" class="tools-content">
          <div 
            :class="['tool-item', { active: activeTool === 'LineString' }]" 
            @click="handleToolClick('LineString')"
          > 
            <el-icon><EditPen /></el-icon>
            <span>测距</span>
          </div>

          <div 
            :class="['tool-item', { active: activeTool === 'Polygon' }]" 
            @click="handleToolClick('Polygon')"
          >
            <el-icon><FullScreen /></el-icon>
            <span>测面</span>
          </div>

          <div class="tool-item delete" @click="handleClearAll">
            <el-icon><Delete /></el-icon>
            <span>清除</span>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, onUnmounted, watch } from 'vue';
import { Tools, EditPen, FullScreen, Delete } from '@element-plus/icons-vue';
import Draw from 'ol/interaction/Draw';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Style, Fill, Stroke, Circle, Text } from 'ol/style';
import { getArea, getLength } from 'ol/sphere';

const mapRef = inject('olMap'); 
const isExpanded = ref(false);
const activeTool = ref(null); // 存储当前类型: 'LineString', 'Polygon' 或 null
let draw = null; 

// 1. 静态样式配置 (防止绘制完成后消失)
const sharedStyle = new Style({
  fill: new Fill({ color: 'rgba(64, 158, 255, 0.2)' }),
  stroke: new Stroke({ color: '#409EFF', width: 2.5 }),
  image: new Circle({ 
    radius: 5, 
    fill: new Fill({ color: '#fff' }), 
    stroke: new Stroke({ color: '#409EFF', width: 2 }) 
  })
});

// 2. 测量图层
const measureSource = new VectorSource();
const measureLayer = new VectorLayer({
  source: measureSource,
  style: (feature) => {
    // 关键点：如果 feature 自己有样式用自己的（标注），没有用默认的（线面）
    return feature.getStyle() || sharedStyle;
  },
  zIndex: 1000
});

watch(() => mapRef.value, (map) => {
  if (map) map.addLayer(measureLayer);
}, { immediate: true });

/**
 * 彻底关闭模块的核心函数
 */
const stopInteraction = () => {
  const map = mapRef.value;
  if (!map) return;

  // 1. 物理移除交互
  if (draw) {
    map.removeInteraction(draw);
    draw = null;
  }
  
  // 2. 确保移除所有Draw类型的交互器
  const interactions = map.getInteractions().getArray();
  interactions.forEach(interaction => {
    if (interaction instanceof Draw) {
      map.removeInteraction(interaction);
    }
  });
  
  // 3. 状态变量清空
  activeTool.value = null;
  
  // 4. 强制恢复鼠标指针
  map.getViewport().style.cursor = 'default';
};

/**
 * 测距/测面点击逻辑
 */
const handleToolClick = (type) => {
  const map = mapRef.value;
  if (!map) return;

  // 情况A：如果点击的是当前正在运行的工具 -> 直接关闭
  if (activeTool.value === type) {
    stopInteraction();
    return;
  }

  // 情况B：开启新工具（先关闭旧的）
  stopInteraction();
  activeTool.value = type;

  draw = new Draw({
    source: measureSource,
    type: type,
    // 绘制时的样式（虚线效果）
    style: new Style({
      stroke: new Stroke({ color: 'rgba(64, 158, 255, 0.8)', lineDash: [10, 10], width: 2 }),
      image: new Circle({ radius: 5, stroke: new Stroke({ color: '#409EFF' }), fill: new Fill({ color: 'rgba(255,255,255,0.5)' }) })
    })
  });

  draw.on('drawend', (evt) => {
    const geom = evt.feature.getGeometry();
    const output = type === 'Polygon' ? formatArea(geom) : formatLength(geom);
    
    // 为完成后的 Feature 设置永久标注样式
    evt.feature.setStyle(createTextStyle(output));
  });

  map.addInteraction(draw);
  map.getViewport().style.cursor = 'crosshair';
};

/**
 * 清除按钮：物理清空 + 逻辑关闭
 */
const handleClearAll = () => {
  const map = mapRef.value;
  if (!map) return;
  // 第一步：先停掉绘画动作和鼠标状态
  stopInteraction();
  
  // 第二步：清空已有的图形数据
  if (measureSource) {
    measureSource.clear();
  }
  // 第三步：确保所有Draw交互器都被移除
  const interactions = map.getInteractions().getArray();
  interactions.forEach(interaction => {
    if (interaction instanceof Draw) {
      map.removeInteraction(interaction);
    }
  });
  
  // 第四步：强制设置鼠标指针
  map.getViewport().style.cursor = 'default';
  
  // 第五步：显示用户反馈
  ElMessage.success('已清除所有测量内容和功能');
};

// --- 工具函数 ---
const formatLength = (line) => {
  const length = getLength(line);
  return length > 1000 ? (length / 1000).toFixed(2) + ' km' : Math.round(length) + ' m';
};

const formatArea = (polygon) => {
  const area = getArea(polygon);
  return area > 1000000 ? (area / 1000000).toFixed(2) + ' km²' : Math.round(area) + ' m²';
};

const createTextStyle = (text) => {
  return new Style({
    stroke: new Stroke({ color: '#409EFF', width: 2 }),
    fill: new Fill({ color: 'rgba(64, 158, 255, 0.2)' }),
    text: new Text({
      text: text,
      font: 'bold 13px Microsoft YaHei',
      fill: new Fill({ color: '#fff' }),
      backgroundFill: new Fill({ color: 'rgba(0, 0, 0, 0.7)' }),
      padding: [4, 8, 4, 8],
      offsetY: -15,
      stroke: new Stroke({ color: '#000', width: 1 })
    })
  });
};

onUnmounted(() => stopInteraction());
</script>

<style scoped>
.map-tools-sidebar {
  position: absolute;
  top: 30px;
  right: 0px;
  z-index: 2000;
}

.tools-wrapper {
  display: flex;
  background: rgba(20, 20, 20, 0.85);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  color: #fff;
  height: 50px;
  transition: all 0.3s ease;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.tools-header {
  padding: 0 15px;
  display: flex;
  align-items: center;
  background: #409EFF;
  cursor: pointer;
  gap: 8px;
  user-select: none;
}

.title-text {
  font-weight: bold;
  font-size: 14px;
}

.tools-content {
  display: flex;
  align-items: center;
  padding: 0 4px;
}

.tool-item {
  padding: 0 14px;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
  color: #adadad;
  transition: all 0.2s;
  white-space: nowrap;
}

.tool-item:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.tool-item.active {
  color: #409EFF;
  background: rgba(64, 158, 255, 0.15);
  font-weight: bold;
}

.tool-item.delete:hover {
  color: #f56c6c;
}
</style>