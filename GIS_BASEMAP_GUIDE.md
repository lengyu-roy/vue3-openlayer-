# GIS地图底图切换系统

按照GIS行业开发经验创建的底图管理系统，遵循以下原则：
- **关注点分离**: 配置、逻辑、展示分离
- **可复用性**: 组合式API便于在不同组件中复用
- **可维护性**: 清晰的目录结构和文档
- **可扩展性**: 易于添加新的底图源和功能

## 📁 文件结构

```
src/
├── config/
│   └── basemaps.js              # 底图配置数据库
├── composables/
│   └── useBasemapSwitcher.js    # 底图切换业务逻辑
├── components/Map/
│   ├── BaseMapSwitcher.vue      # 底图切换UI控件
│   └── MapViewGIS.vue           # 新的GIS地图视图组件
└── utils/
    └── mapConfig.js             # 保留原有的全局地图配置
```

## 🚀 核心模块说明

### 1. `src/config/basemaps.js` - 底图配置

定义了所有可用的底图源及其属性：

```javascript
// 包含信息
- name: 底图显示名称
- category: 底图分类（CN地图、国际地图、卫星影像、地形图）
- layers: 底图包含的图层数组（支持多图层合成）
- opacity: 透明度
- visible: 是否可见
- projection: 坐标投影系统
```

**特点**：
- ✅ 支持中国地图（天地图、百度、高德）
- ✅ 支持国际地图（OpenStreetMap）
- ✅ 支持卫星影像和地形图
- ✅ 元数据完整，便于扩展

### 2. `src/composables/useBasemapSwitcher.js` - 底图切换Logic

GIS级别的底图管理逻辑，提供以下能力：

```javascript
// 主要方法
- switchBasemap(key)        // 切换底图
- initializeBasemap(key)    // 初始化底图
- createBasemapLayers()     // 创建底图图层
- removeBasemapLayers()     // 移除底图图层
- getAvailableBasemaps()    // 获取所有底图

// 响应式属性
- currentBasemapKey         // 当前底图标识
- currentBasemap            // 当前底图配置对象
```

**特点**：
- ✅ 图层缓存优化（避免重复创建）
- ✅ 支持图层堆栈管理
- ✅ 自动处理图层的visible/opacity
- ✅ 完整的生命周期管理

### 3. `src/components/Map/BaseMapSwitcher.vue` - 底图切换控件

响应式的UI控件组件，按分类展示底图：

**Props**:
- `currentBasemapKey`: 当前选中的底图标识

**Events**:
- `switch-basemap`: 底图切换事件

**特点**:
- ✅ 按分类组织底图（更清晰的UX）
- ✅ 实时高亮当前选中底图
- ✅ 响应式设计（移动端友好）
- ✅ 精美的UI样式

### 4. `src/components/Map/MapViewGIS.vue` - GIS地图视图

整合所有模块的地图视图组件：

**特点**:
- ✅ 使用新的GIS组件和Logic
- ✅ 独立于原有的Mapview0.vue
- ✅ 更好的代码结构和注释
- ✅ 易于扩展（添加更多地图功能）

## 📋 使用方式

### 方式一：直接使用新的MapViewGIS组件

```vue
<template>
  <MapViewGIS />
</template>

<script setup>
import MapViewGIS from '@/components/Map/MapViewGIS.vue'
</script>
```

### 方式二：在现有组件中使用

在 `Mapview0.vue` 中替改为使用新模块：

```vue
<template>
  <div ref="mapContainer" class="map__x">
    <BaseMapSwitcher
      :current-basemap-key="basemapSwitcher.currentBasemapKey.value"
      @switch-basemap="handleBasemapSwitch"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import Map from 'ol/Map.js'
import View from 'ol/View.js'
import BaseMapSwitcher from './BaseMapSwitcher.vue'
import { useBasemapSwitcher } from '@/composables/useBasemapSwitcher'

const mapContainer = ref(null)
let map = null
let basemapSwitcher = null

const handleBasemapSwitch = (basemapKey) => {
  basemapSwitcher.switchBasemap(basemapKey)
}

onMounted(() => {
  map = new Map({
    target: mapContainer.value,
    view: new View({ /* ... */ })
  })

  basemapSwitcher = useBasemapSwitcher(ref(map))
  basemapSwitcher.initializeBasemap('tianditu')
})
</script>
```

## 🎯 扩展指南

### 添加新的底图源

1. 在 `src/config/basemaps.js` 中添加新配置：

```javascript
export const BASEMAPS = {
  // ... 现有底图
  newBasemap: {
    name: '新地图',
    category: 'chinese',
    type: 'tile',
    visible: false,
    opacity: 1,
    zIndex: 0,
    layers: [
      {
        id: 'new_layer',
        name: '新图层',
        url: 'https://your-tile-url/{z}/{x}/{y}',
        attribution: '© Your Source',
        projection: 'EPSG:3857'
      }
    ]
  }
}
```

2. 底图切换器会自动识别并显示新底图！

### 添加新分类

```javascript
export const BASEMAP_CATEGORIES = {
  chinese: 'CN地图',
  newCategory: '新分类'  // 添加
}
```

## 🔧 GIS最佳实践

本系统遵循以下GIS行业标准：

1. **投影坐标系统**: 每个底图明确标注投影系统
2. **图层堆栈管理**: 支持多底图合成（如地图+注记）
3. **性能优化**: 图层缓存，避免重复创建
4. **元数据完整**: 包含属性、属性、来源信息
5. **API设计**: 清晰的接口，易于使用和维护

## 📝 注意事项

- ✅ 新模块独立创建，**不覆盖**原有文件
- ✅ 原有 `Mapview0.vue` 和 `mapConfig.js` 保留
- ✅ 可根据需求逐步迁移或并行使用两套系统
- ✅ 所有底图URL均为示例，实际使用需替换为有效的API Key和源

## 🚦 下一步

推荐按以下步骤集成：

1. **验证**: 在 App.vue 中尝试使用 MapViewGIS
2. **优化**: 根据实际需求调整底图配置
3. **迁移**: 逐步将功能迁移到新系统
4. **扩展**: 添加图层管理、标注等GIS功能
