<template>
  <div class="annotation-tool-panel">
    <div class="annotation-toggle-btn" @click="togglePanel">
      <span class="annotation-icon">✏️</span>
    </div>
    <div v-if="panelVisible" class="annotation-panel">
      <h3>标注工具</h3>
      <div class="annotation-buttons">
        <button 
          :class="['annotation-btn', { active: annotationType === 'point' }]" 
          @click="setAnnotationType('point')"
        >
          点标注
        </button>
        <button 
          :class="['annotation-btn', { active: annotationType === 'text' }]" 
          @click="setAnnotationType('text')"
        >
          文字标注
        </button>
        <button 
          :class="['annotation-btn', { active: annotationType === 'marker' }]" 
          @click="setAnnotationType('marker')"
        >
          标记标注
        </button>
      </div>
      
      <!-- 文字标注输入框 -->
      <div v-if="annotationType === 'text'" class="text-input-container">
        <input 
          v-model="textInput" 
          type="text" 
          placeholder="输入标注文字" 
          class="text-input"
          @keyup.enter="finishTextAnnotation"
        />
        <div class="text-style-controls">
          <select v-model="textStyle.fontSize" class="style-select">
            <option value="12">12px</option>
            <option value="14">14px</option>
            <option value="16">16px</option>
            <option value="18">18px</option>
            <option value="20">20px</option>
          </select>
          <input 
            v-model="textStyle.color" 
            type="color" 
            class="color-picker" 
            title="文字颜色"
          />
        </div>
        <button class="confirm-text-btn" @click="finishTextAnnotation">确认标注</button>
      </div>
      
      <div class="annotation-actions">
        <button class="delete-btn" @click="deleteSelectedFeature" :disabled="!selectedFeature">
          删除选中
        </button>
        <button class="clear-all-btn" @click="clearAnnotations">清空全部</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, inject, onMounted, onUnmounted } from 'vue';
import VectorSource from 'ol/source/Vector';
import VectorLayer from 'ol/layer/Vector';
import { Circle as CircleStyle, Fill, Stroke, Style, Text, Icon } from 'ol/style';
import Point from 'ol/geom/Point';
import Feature from 'ol/Feature';
import { fromLonLat } from 'ol/proj';
import Select from 'ol/interaction/Select';
import { click } from 'ol/events/condition';

const mapRef = inject('olMap');
const panelVisible = ref(false);
const annotationType = ref(null);
const textInput = ref('');
const selectedFeature = ref(null);
const selectInteraction = ref(null);

// 文字样式配置
const textStyle = ref({
  fontSize: '16',
  color: '#ff0000'
});

// 创建矢量图层用于标注
const source = new VectorSource();
const vectorLayerInstance = new VectorLayer({
  source: source,
  style: function(feature) {
    const geometryType = feature.getGeometry().getType();
    const annotationType = feature.get('type');
    
    if (annotationType === 'text') {
      // 文字标注样式
      return new Style({
        text: new Text({
          text: feature.get('text'),
          font: `${feature.get('fontSize')}px Arial`,
          fill: new Fill({
            color: feature.get('color') || '#ff0000'
          }),
          stroke: new Stroke({
            color: '#ffffff',
            width: 2
          }),
          offsetY: -10
        })
      });
    } else if (annotationType === 'marker') {
      // 标记标注样式
      return new Style({
        image: new Icon({
          src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="' + (feature.get('color') || '#ff0000') + '"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>',
          scale: 0.05
        })
      });
    } else {
      // 默认点标注样式
      return new Style({
        image: new CircleStyle({
          radius: 6,
          fill: new Fill({
            color: feature.get('color') || '#ff0000'
          }),
          stroke: new Stroke({
            color: '#ffffff',
            width: 2
          })
        })
      });
    }
  }
});

// 事件处理器
const mapClickHandler = ref(null);

// 设置标注类型
function setAnnotationType(type) {
  if (annotationType.value === type) {
    // 如果当前已经是该类型，则取消标注
    cancelAnnotation();
    return;
  }
  
  // 取消之前的标注
  cancelAnnotation();
  
  annotationType.value = type;
  
  // 添加地图点击事件监听器
  mapClickHandler.value = mapRef.value.on('click', handleMapClick);
}

// 处理地图点击事件
function handleMapClick(event) {
  if (!annotationType.value) return;
  
  const coordinate = event.coordinate;
  
  if (annotationType.value === 'text') {
    // 文字标注需要等待用户输入文字
    if (textInput.value.trim()) {
      addTextAnnotation(coordinate, textInput.value);
      textInput.value = ''; // 清空输入框
    } else {
      alert('请输入标注文字');
    }
  } else if (annotationType.value === 'point') {
    // 点标注
    addPointAnnotation(coordinate);
  } else if (annotationType.value === 'marker') {
    // 标记标注
    addMarkerAnnotation(coordinate);
  }
}

// 添加点标注
function addPointAnnotation(coordinate) {
  const pointFeature = new Feature({
    geometry: new Point(coordinate),
    type: 'point',
    color: textStyle.value.color
  });
  
  source.addFeature(pointFeature);
}

// 添加文字标注
function addTextAnnotation(coordinate, text) {
  const textFeature = new Feature({
    geometry: new Point(coordinate),
    type: 'text',
    text: text,
    fontSize: textStyle.value.fontSize,
    color: textStyle.value.color
  });
  
  source.addFeature(textFeature);
}

// 添加标记标注
function addMarkerAnnotation(coordinate) {
  const markerFeature = new Feature({
    geometry: new Point(coordinate),
    type: 'marker',
    color: textStyle.value.color
  });
  
  source.addFeature(markerFeature);
}

// 完成文字标注
function finishTextAnnotation() {
  if (textInput.value.trim()) {
    // 因为还没有点击地图，所以需要提示用户点击地图放置标注
    alert('请点击地图放置文字标注');
  }
}

// 取消当前标注
function cancelAnnotation() {
  if (mapClickHandler.value) {
    mapRef.value.un('click', mapClickHandler.value);
    mapClickHandler.value = null;
  }
  annotationType.value = null;
}

// 删除选中的要素
function deleteSelectedFeature() {
  if (selectedFeature.value) {
    source.removeFeature(selectedFeature.value);
    selectedFeature.value = null;
  }
}

// 清空所有标注
function clearAnnotations() {
  source.clear();
  selectedFeature.value = null;
}

// 切换面板显示
function togglePanel() {
  panelVisible.value = !panelVisible.value;
  if (!panelVisible.value) {
    cancelAnnotation();
  }
}

// 组件挂载时初始化
onMounted(() => {
  // 添加标注矢量图层
  if (mapRef.value) {
    mapRef.value.addLayer(vectorLayerInstance);
    
    // 初始化选择交互，用于选择标注要素
    selectInteraction.value = new Select({
      condition: click,
      style: function(feature) {
        const originalStyle = vectorLayerInstance.getStyleFunction()(feature);
        if (Array.isArray(originalStyle)) {
          // 如果原样式是数组，复制并添加选择样式
          const styles = [...originalStyle];
          styles.push(new Style({
            image: new CircleStyle({
              radius: 8,
              stroke: new Stroke({
                color: '#00ff00',
                width: 3
              })
            })
          }));
          return styles;
        } else {
          // 如果原样式是单个样式对象
          return [
            originalStyle,
            new Style({
              image: new CircleStyle({
                radius: 8,
                stroke: new Stroke({
                  color: '#00ff00',
                  width: 3
                })
              })
            })
          ];
        }
      }
    });
    
    selectInteraction.value.on('select', function(event) {
      if (event.selected.length > 0) {
        selectedFeature.value = event.selected[0];
      } else {
        selectedFeature.value = null;
      }
    });
    
    mapRef.value.addInteraction(selectInteraction.value);
  }
});

// 组件卸载时清理资源
onUnmounted(() => {
  cancelAnnotation();
  
  if (selectInteraction.value && mapRef.value) {
    mapRef.value.removeInteraction(selectInteraction.value);
  }
  
  if (vectorLayerInstance && mapRef.value) {
    mapRef.value.removeLayer(vectorLayerInstance);
  }
});
</script>

<style scoped>
.annotation-tool-panel {
  position: absolute;
  top: 170px;
  left: 20px;
  z-index: 999;
}

.annotation-toggle-btn {
  width: 40px;
  height: 40px;
  background: #28a745;
  color: white;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}

.annotation-toggle-btn:hover {
  background: #218838;
}

.annotation-panel {
  position: absolute;
  top: 45px;
  left: 0;
  background: white;
  border-radius: 4px;
  padding: 15px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
  min-width: 220px;
}

.annotation-panel h3 {
  margin: 0 0 10px 0;
  font-size: 14px;
  text-align: center;
}

.annotation-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}

.annotation-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: #f8f9fa;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.annotation-btn.active {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.annotation-btn:hover {
  background: #e9ecef;
}

.text-input-container {
  margin-bottom: 10px;
}

.text-input {
  width: 100%;
  padding: 6px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 5px;
}

.text-style-controls {
  display: flex;
  gap: 5px;
  margin-bottom: 5px;
}

.style-select {
  padding: 4px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 11px;
}

.color-picker {
  width: 30px;
  height: 30px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.confirm-text-btn {
  width: 100%;
  padding: 6px;
  background: #17a2b8;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.confirm-text-btn:hover {
  background: #138496;
}

.annotation-actions {
  display: flex;
  gap: 5px;
  margin-top: 10px;
}

.delete-btn, .clear-all-btn {
  flex: 1;
  padding: 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.delete-btn {
  background: #ffc107;
  color: #212529;
}

.delete-btn:hover:not(:disabled) {
  background: #e0a800;
}

.delete-btn:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.clear-all-btn {
  background: #dc3545;
  color: white;
}

.clear-all-btn:hover {
  background: #c82333;
}
</style>