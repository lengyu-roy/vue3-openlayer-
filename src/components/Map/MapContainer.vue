<template>
  <div ref="mapContainer" class="map-container">
    <BaseMapSwitcher />
    <MouseCoordinate />
    <VectorLayerControl />
    <RasterLayerControl />
    <!-- <FireFilter/> -->
    <!-- <AnnotationTool /> -->
    <MeasureTool/>
    <FireFilter v-if="showFireFilter" @closeFireFilter="handleCloseFireFilter"/>
  </div>
</template>

<script setup>
import { ref, onMounted, provide } from 'vue'
import { Map, View } from 'ol'
// import TileLayer from 'ol/layer/Tile'
// import XYZ from 'ol/source/XYZ'
import { fromLonLat } from 'ol/proj'
import LayerGroup from 'ol/layer/Group'
import BaseMapSwitcher from './controls/BaseMapSwitcher.vue'
import MouseCoordinate from './controls/MouseCoordinate.vue'
import VectorLayerControl from './controls/VectorLayerControl.vue'
import RasterLayerControl from './controls/RasterLayerControl.vue'
import FireFilter from './tools/FireFilter.vue'
// import AnnotationTool from './tools/AnnotationTool.vue'
import MeasureTool from './tools/MeasureTool.vue'
//+属性定义
const props = defineProps({
  showFireFilter: {
    type: Boolean,
    default: false
  }
})
 
const emit = defineEmits(['closeFireFilter'])

const mapContainer = ref(null)
const map = ref(null)

provide('olMap', map)

// +点击事件处理
const handleCloseFireFilter = () => {
  emit('closeFireFilter')
}
// const gaodeSatelliteLayer = new TileLayer({
//     source: new XYZ({ url: 'https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}' })
//   })
// const gaodelabelLayer = new TileLayer({
//     source: new XYZ({ url: 'https://webst01.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}' })
//   })
// let baseLayerGroup = new LayerGroup({ layers: [gaodeSatelliteLayer, gaodelabelLayer] })
let baseLayerGroup = new LayerGroup({ layers: [] })

onMounted(() => {
  map.value = new Map({
    controls: [],
    target: mapContainer.value,
    layers: [baseLayerGroup],
    view: new View({
      center: fromLonLat([108.9467, 34.2889]),
      zoom: 4.5
    })
  })
})
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100vh;
  position: relative;
}
</style>
