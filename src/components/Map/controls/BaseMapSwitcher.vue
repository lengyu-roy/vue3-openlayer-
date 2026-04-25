  <template>
    <div class="basemap-gallery">
      <div
        v-for="item in basemapList"
        :key="item.key"
        class="basemap-btn"
        :class="{ active: currentBasemap === item.key }"
        @click="switchLayer(item.key)"
      >
        <div class="btn-icon">
          <img :src="item.img" alt="" />
        </div>
        <span class="btn-name">{{ item.name }}</span>
      </div>
    </div>
  </template>

  <script setup>
  import { ref, inject,onUnmounted,watch } from 'vue'
  import TileLayer from 'ol/layer/Tile'
  import XYZ from 'ol/source/XYZ'
  import LayerGroup from 'ol/layer/Group'

  const mapRef = inject('olMap', ref(null)) // 从父组件注入地图实例
  console.log('mapRef:', mapRef)

  const currentBasemap = ref('gaodeSatellite')
  let baseLayerGroup = null

  const basemapList = [
    { key: 'tdtSatellite', name: '天地图卫星', img: '/public/tdt.png' },
    { key: 'gaodeSatellite', name: '高德卫星', img: '/public/gaode.png' },
    { key: 'VectorSatellite', name: '高德矢量', img: '/public/Vectors.png' },
    // { key: 'googleSatellite', name: '谷歌卫星', img: '/public/google.png' },
     ]

  // 定义图层
  const gaodeSatelliteLayer = new TileLayer({
    source: new XYZ({ url: 'https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}' })
  })
  const gaodelabelLayer = new TileLayer({
    source: new XYZ({ url: 'https://webst01.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}' })
  })
  const VectorSatelliteLayer = new TileLayer({
    source: new XYZ({ url: 'https://webst01.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}' })
  })
  const tdtSatelliteLayer = new TileLayer({
    source: new XYZ({ url: 'https://t0.tianditu.gov.cn/DataServer?T=img_w&x={x}&y={y}&l={z}&tk=56b681ac3d1bc24b152aeddfa68a74e6' })
  })
  const tdtlabelLayer = new TileLayer({
    source: new XYZ({ url: 'https://t0.tianditu.gov.cn/DataServer?T=cia_w&x={x}&y={y}&l={z}&tk=56b681ac3d1bc24b152aeddfa68a74e6' })
  })
  // const googleLayer = new TileLayer({
  //   source: new XYZ({ url: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}' })
  //  })

  watch(
    () => mapRef.value,
    (map) => {
    if (!map) return;
    console.log('map 初始化完成')
    const existingGroup = map.getLayers().getArray().find(layer => layer instanceof LayerGroup)
    if (existingGroup) {
      baseLayerGroup = existingGroup
    } else {
      baseLayerGroup = new LayerGroup({
        // layers: [gaodeSatelliteLayer, gaodelabelLayer]
        layers: [gaodeSatelliteLayer]
      })
      map.addLayer(baseLayerGroup)
    }

    // 默认加载底图（很重要）
    switchLayer(currentBasemap.value)
  },
  // 立即执行一次回调
  { immediate: true }
)

  const switchLayer = (type) => {
    currentBasemap.value = type
    const urlMap = {
      tdtSatellite: [tdtSatelliteLayer, tdtlabelLayer],
      gaodeSatellite: [gaodeSatelliteLayer, gaodelabelLayer],
      VectorSatellite: [VectorSatelliteLayer]
    }
    if (!baseLayerGroup) return
    baseLayerGroup.getLayers().clear()
    urlMap[type].forEach(layer => {
      baseLayerGroup.getLayers().push(layer)
    })
  }
  onUnmounted(() => {
    if (mapRef.value && baseLayerGroup) {
      mapRef.value.removeLayer(baseLayerGroup)
    }
   })
  </script>

  <style scoped>
  .basemap-gallery {
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 20px;
    z-index: 1000;
  }
  .basemap-btn {
    padding: 10px 10px;
    margin: 5px 5px;
    cursor: pointer;
    border-radius: 5px;
    background-color: #dee1e2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .active {
    background-color: #6b92c2;
    color: #ffffff;
  }
  .btn-icon {
    width: 100px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .btn-icon img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .btn-name {
    font-size: 15px;
    text-align: center;
  }
  </style>