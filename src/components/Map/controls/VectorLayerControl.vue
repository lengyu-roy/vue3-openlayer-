<template>
  <div class="layer-sidebar" :class="{ expanded: isExpanded } ">
    <div class="toggle-btn" @click="isExpanded = !isExpanded"  >
      <span class="text">图层管理</span>
    </div>

    <div class="layer-content">
      <div 
        v-for="item in layers" 
        :key="item.id" 
        class="layer-card"
        :class="{ active: item.visible }"
        @click="handleToggle(item)"
      >
        <img :src="item.icon" class="layer-icon" />
        <span class="layer-name">{{ item.name }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, watch, reactive, onUnmounted } from 'vue';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import GeoJSON from 'ol/format/GeoJSON';
import Style from 'ol/style/Style';
import Stroke from 'ol/style/Stroke';
import Fill from 'ol/style/Fill';
import { pointerMove } from 'ol/events/condition';
import Overlay from 'ol/Overlay';

let infoOverlay = null;
let infoEl = null;
// 注入父组件提供的地图实例
const mapRef = inject('olMap');
const isExpanded = ref(false);
let highlightLayer = null;
let selectedFeature = null;

// 监听地图点击事件，点击地图时收起面板
const setupMapClickHandler = () => {
  if (mapRef.value) {
    mapRef.value.on('click', () => {
      if (isExpanded.value) {
        isExpanded.value = false;
      }
    });
  }
}

// 图层配置数据，（reactive）Vue 的响应式 API，用来把一个普通对象转换成响应式对象。
const layers = reactive([
  { id: 'province', name: '省界',
    icon: '/province.png',
    url: '/geojson/province1.geojson',
    visible: false,
    style: new Style({
      stroke: new Stroke({ color: 'rgba(255, 255, 255, 0.6)', width: 1.5 }),
      fill: new Fill({ color: 'rgba(255, 0, 0, 0)' })
    }),
    instance: null },
  { id: 'city',
    name: '市界',
    icon: '/city.png',
    url: '/geojson/city1.geojson',
    visible: false,
    style: new Style({
      stroke: new Stroke({ color: 'rgba(0, 153, 0, 1)', width: 0.6 }),
      fill: new Fill({ color: 'rgba(0, 153, 0, 0)' })
    }),
    instance: null },
  { id: 'xian',
    name: '县界',
    icon: '/xian.png',
    url: '/geojson/xian1.geojson',
    visible: false,
    style: new Style({
      stroke: new Stroke({ color: 'rgba(0, 102, 204, 1)', width: 0.3 }),
      fill: new Fill({ color: 'rgba(0, 102, 204, 0)' })
    }),
    instance: null },
]);

console.log('LayerControl layers:', layers);

// 核心逻辑：监听地图实例是否加载完成
watch(
  () => mapRef.value,
  (map) => {
    if (map) {
      initAllLayers(map);
      setupMapClickHandler();
      setupMouseHover(map);
    }
  },
  { immediate: true }
);

function initAllLayers(map) {
  layers.forEach(item => {
    if (item.instance) return; // 避免重复创建

    const vectorSource = new VectorSource({
      url: item.url,
      format: new GeoJSON()
    });
    const vectorLayer = new VectorLayer({
      source: vectorSource,
      style: item.style,
      visible: item.visible,
      // 给图层打上标识，方便后续在地图中查找
      properties: { id: item.id }, 
      zIndex: 1000
    });
    item.instance = vectorLayer;
    map.addLayer(vectorLayer);
  });
}

// 设置鼠标悬停高亮功能
function setupMouseHover(map) {
  // 创建高亮图层
  if (!highlightLayer) {
    highlightLayer = new VectorLayer({
      source: new VectorSource(),
      style: new Style({
        stroke: new Stroke({ color: 'rgba(255, 255, 0, 1)', width: 4 }),
        fill: new Fill({ color: 'rgba(255, 255, 0, 0.3)' })
      }),
      zIndex: 2000
    });
    map.addLayer(highlightLayer);
  }
  
  // 鼠标移动事件处理
  map.on('pointermove', (e) => {
    // console.log(e)
    const coordinate = e.coordinate;
    let foundFeature = null;
    
    // 检查所有可见图层中的要素
    layers.forEach(item => {
      if (item.instance && item.visible) {
        const features = item.instance.getSource().getFeaturesAtCoordinate(coordinate);
      //   map.forEachFeatureAtPixel(e.pixel, (feature) => {
      //   foundFeature = feature;
      // });
        if (!infoOverlay) {
          infoEl = document.createElement('div');
          infoEl.className = 'feature-tooltip';

          infoOverlay = new Overlay({
            element: infoEl,
            offset: [10, 0],
            positioning: 'center-left'
          });
          map.addOverlay(infoOverlay);
        }
        console.log(features)
        if (features.length > 0) {
          foundFeature = features[0];
          
        }
      }
    });
    // 高亮切换逻辑
    if (foundFeature !== selectedFeature) {
      highlightLayer.getSource().clear();
      
      if (foundFeature) {
        highlightLayer.getSource().addFeature(foundFeature);
        selectedFeature = foundFeature;

        // 获取属性
        const name = foundFeature.get('name') || '未知';
        const gb = foundFeature.get('gb') || '未知';
        // 设置内容
        infoEl.innerHTML = `区域：${name}<br>gb：${gb}`;
        // 设置位置
        infoOverlay.setPosition(coordinate);
        
        map.getTargetElement().style.cursor = 'pointer';
      } else {
        infoOverlay.setPosition(null);
        selectedFeature = null;
        map.getTargetElement().style.cursor = 'default';
      }
    }
    
  });
}

  
function handleToggle(item) {
  item.visible = !item.visible;
  if (item.instance) {
    item.instance.setVisible(item.visible);
  }
}

// 销毁时清理图层，防止内存泄漏
onUnmounted(() => {
  if (mapRef.value) {
    layers.forEach(item => {
      if (item.instance) mapRef.value.removeLayer(item.instance);
    });
    if (highlightLayer) {
      mapRef.value.removeLayer(highlightLayer);
    }
  }
});
</script>

<style scoped>
.layer-sidebar {
  position: absolute;
  top: 20%;
  right: 0;
  transform: translateY(-50%) translateX(calc(100% - 40px));
  display: flex;
  background: white;
  box-shadow: -2px 0 8px rgba(0,0,0,0.15);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 8px 0 0 8px;
  z-index: 1000;

}

.layer-sidebar.expanded { 
  transform: translateY(-50%) translateX(0);
}

.toggle-btn {
  width: 40px;
  background: #303133;
  color: white;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px 0;
  border-radius: 8px 0 0 8px;
}

.toggle-btn .text {
  writing-mode: vertical-lr;
  font-size: 13px;
  letter-spacing: 2px;
}

.layer-content {
  display: flex;
  padding: 20px;
  gap: 20px;
}

.layer-card {
  display: flex; 
  flex-direction: column;
  align-items: center;
  width: 80px;
  cursor: pointer;
  padding: 10px;
  border: 2px solid transparent;
  border-radius: 12px;
  transition: all 0.3s;
}

.layer-card:hover {
  background: #f5f7fa;
}

.layer-card.active {
  background: #ecf5ff;
  border-color: #409eff;
}

.layer-icon {
  width: 100px;
  height: 100px;
  margin-bottom: 8px;
  object-fit: contain;
}

.layer-name {
  font-size: 14px;
  font-weight: bold;
  color: #606266;
}
</style>

<style>
.feature-tooltip {
  background: rgba(200, 100, 200, 0.7);
  color: #fff;
  padding: 4px 10px;
  border-radius: 4px;
  white-space: nowrap;
  font-size: 13px;
  pointer-events: none;
}
</style>