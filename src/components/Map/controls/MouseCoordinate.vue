<template>
  <div class="coordinate-panel">
    {{ mouseLonLat }}
  </div>
</template>

<script setup>
import { ref, inject, onUnmounted, watch } from 'vue'
import { transform } from 'ol/proj'

// 注入父组件提供的地图实例
const mapRef = inject('olMap')

const mouseLonLat = ref('经度: --, 纬度: --')
let pointerMoveHandler = null

watch(
  () => mapRef.value,
  (map) => {
    if (!map) {
      // 如果 map 变为 null，移除事件监听器
      if (pointerMoveHandler) {
        //un 是取消监听事件的方法
        map.un('pointermove', pointerMoveHandler)
        pointerMoveHandler = null
      }
      return
    }

    // 添加事件监听器
    pointerMoveHandler = (evt) => {
    const coordinate = evt.coordinate
    if (coordinate) {
        try {
          const lonLat = transform(coordinate, 'EPSG:3857', 'EPSG:4326')
          const lon = lonLat[0].toFixed(4)
          const lat = lonLat[1].toFixed(4)
          mouseLonLat.value = `经度: ${lon}, 纬度: ${lat}`
        } catch (error) {
          console.warn('坐标转换失败', error)
        }
      }
    }

    map.on('pointermove', pointerMoveHandler)
  },
  { immediate: true }
)

onUnmounted(() => {
  if (mapRef.value && pointerMoveHandler) {
    mapRef.value.un('pointermove', pointerMoveHandler)
  }
})
</script>

<style scoped>
.coordinate-panel {
  position: absolute;
  bottom: 80px;
  right: 10px;
  color: #fff;
  padding: 8px 16px;
  border-radius: 8px;
  font-family: monospace;
  font-size: 14px;
  /* font-family: 'Courier New', Courier, monospace; */
  font-weight: bold;
  pointer-events: none;
  z-index: 1000;
  backdrop-filter: blur(4px);
}
</style>