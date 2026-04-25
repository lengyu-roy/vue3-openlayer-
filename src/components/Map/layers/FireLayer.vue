<template>
  <!-- 
    这个组件本质是“逻辑图层组件”
    不需要实际DOM渲染，但必须保留一个根节点
  -->
  <div style="display: none;"></div>
</template>

<script setup>
import { inject, watch, onMounted, onBeforeUnmount, ref } from 'vue'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import Style from 'ol/style/Style'
import CircleStyle from 'ol/style/Circle'
import Fill from 'ol/style/Fill'
import Stroke from 'ol/style/Stroke'

/**
 * 接收父组件传入的 GeoJSON 数据
 */
const props = defineProps({
  geojson: {
    type: Object,
    default: null
  }
})
const mapRef = inject('olMap', ref(null))

/**
 *  * API配置
 */
const API_BASE_URL = 'http://127.0.0.1:8000/api/v1'
/**
 * 加载状态
 */
const loading = ref(false)
/**
 * 图层 & 数据源（组件内部维护）
 */
let vectorSource = null
let vectorLayer = null

/**
 * 🔥 样式函数（根据属性渲染）
 */
const getStyle = (feature) => {
  // 根据后端返回的数据格式获取属性
  const datasource = feature.get('datasource') || feature.get('data_source') || 0
  const intensity = feature.get('intensity') || feature.get('fire_intensity') || 0
  const reliability = feature.get('reliability') || 1
  
  // 根据数据源设置不同颜色
  let color = 'red'
  if (datasource === 'MODIS' || datasource === 1) {
    color = '#ff4444'  // MODIS：深红色
  } else if (datasource === 'VIIRS' || datasource === 2) {
    color = '#ff8800'  // VIIRS：橙色
  } else if (datasource === 7) {
    color = '#ffcc00'  // 其他数据源：黄色
  }
  
  // 根据火强度调整大小
  let radius = 4
  if (intensity > 300) radius = 10
  else if (intensity > 200) radius = 8
  
  // 根据可靠性调整透明度
  let opacity = 0.8
  if (reliability < 0.7) opacity = 0.5
  
  return new Style({
    image: new CircleStyle({
      radius: radius,
      fill: new Fill({
        color: color,
        opacity: opacity
      }),
      stroke: new Stroke({
        color: '#fff',
        width: 2
      })
    })
  })
}

/**
 * 监听地图实例变化
 */
watch(
  () => mapRef.value,
  (map) => {
    if (map && !vectorLayer) {
      // 创建数据源
      vectorSource = new VectorSource()
      // 创建图层
      vectorLayer = new VectorLayer({
        source: vectorSource,
        zIndex: 99
      })
      // 🔥 加入地图
      map.addLayer(vectorLayer)
      console.log('FireLayer 地图实例已初始化')
    }
  },
  { immediate: true }
)

/**
 * 监听 GeoJSON 数据变化
 */
watch(
  () => props.geojson,
  (val) => {
    if (!val || !vectorSource) return

    // 清空旧数据
    vectorSource.clear()

    // 转换 GeoJSON → Features
    const features = new GeoJSON().readFeatures(val, {
      featureProjection: 'EPSG:3857'
    })

    // 设置样式
    features.forEach(f => {
      f.setStyle(getStyle(f))
    })

    // 加入数据源
    vectorSource.addFeatures(features)

    // 自动缩放到数据范围
    const map = mapRef.value
    const extent = vectorSource.getExtent()

    if (extent && map) {
      map.getView().fit(extent, {
        padding: [50, 50, 50, 50],
        duration: 500
      })
    }
  },
  { deep: true }
)

/**
 * 组件卸载时清理图层（防止重复叠加）
 */
onBeforeUnmount(() => {
  const map = mapRef.value

  if (map && vectorLayer) {
    map.removeLayer(vectorLayer)
  }
})
</script>

<style scoped>
/* 该组件不需要视觉样式 */
</style>