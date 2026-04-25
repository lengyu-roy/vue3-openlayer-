<template>
  <div style="display:none;"></div>
</template>

<script setup>
import { inject, watch, ref } from 'vue'
import axios from 'axios'
import VectorLayer from 'ol/layer/Vector'
import VectorSource from 'ol/source/Vector'
import GeoJSON from 'ol/format/GeoJSON'
import Style from 'ol/style/Style'
import Stroke from 'ol/style/Stroke'
import Fill from 'ol/style/Fill'

const props = defineProps({
  districtId: Number
})

const mapRef = inject('olMap', ref(null))

let vectorSource = new VectorSource()
let vectorLayer = new VectorLayer({
  source: vectorSource,
  zIndex: 10
})

/**
 * 样式
 */
const style = new Style({
  stroke: new Stroke({
    color: '#409EFF',
    width: 2
  }),
  fill: new Fill({
    color: 'rgba(64,158,255,0.1)'
  })
})

/**
 * 加载行政区
 */
const loadGeo = async (id) => {
  if (!id) return

  const res = await axios.get(
    'http://127.0.0.1:8000/api/v1/districts/geo_by_parent',
    {
      params: { parent_id: id }
    }
  )

  vectorSource.clear()

  const features = new GeoJSON().readFeatures(res.data, {
    featureProjection: 'EPSG:3857'
  })

  features.forEach(f => f.setStyle(style))

  vectorSource.addFeatures(features)

  const map = mapRef.value
  if (map) {
    map.getView().fit(vectorSource.getExtent(), {
      padding: [50, 50, 50, 50],
      duration: 500
    })
  }
}

/**
 * 监听选择变化
 */
watch(
  () => props.districtId,
  (id) => {
    loadGeo(id)
  }
)

/**
 * 初始化
 */
watch(
  () => mapRef.value,
  (map) => {
    if (map) {
      map.addLayer(vectorLayer)
    }
  },
  { immediate: true }
)
</script>