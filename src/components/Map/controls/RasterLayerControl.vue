<template>
  <div class="raster-layer-sidebar" :class="{ expanded: isExpanded }">
    <div class="toggle-btn" @click="isExpanded = !isExpanded">
      <span class="text">栅格图层</span>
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
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import XYZ from 'ol/source/XYZ';
import OSM from 'ol/source/OSM';
import WMTS from 'ol/source/WMTS';
import WMS from 'ol/source/TileWMS';
import ImageWMS from 'ol/source/ImageWMS';
import { getTopLeft, getWidth } from 'ol/extent';
import { get as getProjection } from 'ol/proj';
import WMTSTileGrid from 'ol/tilegrid/WMTS';

// 注入父组件提供的地图实例
const mapRef = inject('olMap');
const isExpanded = ref(false);

// 栅格图层配置数据
const layers = reactive([
  
  { 
    id: 'terrain', 
    name: '地形图',
    icon: '/dixing.png',
    type: 'tile',
    visible: false,
    source: new XYZ({
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      attributions: 'Tiles © Esri'
    }),
    instance: null 
  },
  { 
    id: 'wms', 
    name: '土地类型',
    icon: '/tdlx.png',
    type: 'wms',
    visible: false,
    url: 'http://localhost:8082/geoserver/TDLY3/wms',
    params: {
      'LAYERS': 'TDLY3:LUCC_clean',
      'TILED': true
    },
    instance: null 
  },
  { 
    id: 'jiegan', 
    name: '植被类型',
    icon: './jiegan.png',
    type: 'wms',
    visible: false,
	  url: 'http://localhost:8082/geoserver/ZBLX/wms',
    params: {
      'LAYERS': 'ZBLX:glc2000_lucc_1km_China',
      'TILED': true
    },
    instance: null 
  }, 
  { 
    id: 'jiegan', 
    name: '秸秆风险',
    icon: './jiegan.png',
    type: 'wms',
    visible: false,
	  url: 'http://localhost:8082/geoserver/JieGan/wms',
    params: {
      'LAYERS': 'JieGan:StrawRisk_20260416_20260417_SDI',
      'TILED': true
    },
    instance: null 
  }
]);

console.log('RasterLayerControl layers:', layers);

// 核心逻辑：监听地图实例是否加载完成
watch(
  () => mapRef.value,
  (map) => {
    if (map) {
      initAllLayers(map);
    }
  },
  { immediate: true }
);

function initAllLayers(map) {
  layers.forEach(item => {
    if (item.instance) return; // 避免重复创建

    let layer;
    
    switch (item.type) {
      case 'tile':
        layer = new TileLayer({
          source: item.source,
          visible: item.visible,
          properties: { id: item.id, type: 'raster' },
          zIndex: 0 // 栅格图层通常作为底图，zIndex较低
        });
        break;
        
      case 'wms':
        layer = new TileLayer({
          source: new WMS({
            url: item.url,
            params: item.params,
            attributions: item.attributions || ''
          }),
          visible: item.visible,
          properties: { id: item.id, type: 'raster' },
          zIndex: 1
        });
        break;
        
      case 'image':
        layer = new ImageLayer({
          source: new ImageWMS({
            url: item.url,
            params: item.params
          }),
          visible: item.visible,
          properties: { id: item.id, type: 'raster' },
          zIndex: 1
        });
        break;
        
      default:
        console.warn(`未知的图层类型: ${item.type}`);
        return;
    }

    item.instance = layer;
    map.addLayer(layer);
  });
}

function handleToggle(item) {
  // 如果是栅格底图，确保只有一个可见
  if (item.type === 'tile') {
    layers.forEach(layer => {
      if (layer.type === 'tile' && layer.id !== item.id) {
        layer.visible = false;
        if (layer.instance) {
          layer.instance.setVisible(false);
        }
      }
    });
  }
  
  item.visible = !item.visible;
  if (item.instance) {
    item.instance.setVisible(item.visible);
  }
}

// 添加新的栅格图层
function addRasterLayer(config) {
  const newLayer = {
    id: config.id,
    name: config.name,
    icon: config.icon || '/default.png',
    type: config.type,
    visible: config.visible || false,
    ...config
  };
  
  layers.push(newLayer);
  
  // 如果地图已存在，立即创建图层
  if (mapRef.value) {
    initLayer(mapRef.value, newLayer);
  }
}

// 初始化单个图层
function initLayer(map, item) {
  if (item.instance) return;

  let layer;
  
  switch (item.type) {
    case 'tile':
      layer = new TileLayer({
        source: item.source,
        visible: item.visible,
        properties: { id: item.id, type: 'raster' },
        zIndex: 0
      });
      break;
      
    case 'wms':
      layer = new TileLayer({
        source: new WMS({
          url: item.url,
          params: item.params,
          attributions: item.attributions || ''
        }),
        visible: item.visible,
        properties: { id: item.id, type: 'raster' },
        zIndex: 1
      });
      break;
      
    default:
      console.warn(`未知的图层类型: ${item.type}`);
      return;
  }

  item.instance = layer;
  map.addLayer(layer);
}

// 移除栅格图层
function removeRasterLayer(layerId) {
  const index = layers.findIndex(layer => layer.id === layerId);
  if (index !== -1) {
    const layer = layers[index];
    if (layer.instance && mapRef.value) {
      mapRef.value.removeLayer(layer.instance);
    }
    layers.splice(index, 1);
  }
}

// 销毁时清理图层，防止内存泄漏
onUnmounted(() => {
  if (mapRef.value) {
    layers.forEach(item => {
      if (item.instance) mapRef.value.removeLayer(item.instance);
    });
  }
});

// 暴露方法供外部调用
const expose = {
  addRasterLayer,
  removeRasterLayer
};

defineExpose(expose);
</script>

<style scoped>
.raster-layer-sidebar {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%) translateX(calc(100% - 40px));
  display: flex;
  background: white;
  box-shadow: -2px 0 8px rgba(0,0,0,0.15);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 8px 0 0 8px;
  z-index: 999;
}

.raster-layer-sidebar.expanded {
  transform: translateY(-50%) translateX(0);
}

.toggle-btn {
  width: 40px;
  background: #aac7e4;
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
  background: #e8f4fd;
  border-color: #3498db;
}

.layer-icon {
  width: 80px;
  height: 80px;
  margin-bottom: 8px;
  object-fit: contain;
}

.layer-name {
  font-size: 14px;
  font-weight: bold;
  color: #606266;
}
</style>