export const BASE_MAP_CONFIG = [
  {
    key: 'tdtSatellite',
    name: '天地图卫星',
    img: '/public/tdt.png',
    layers: [
      { type: 'xyz', url: 'https://t0.tianditu.gov.cn/DataServer?T=img_w&x={x}&y={y}&l={z}&tk=56b681ac3d1bc24b152aeddfa68a74e6', title: '底图' },
      { type: 'xyz', url: 'https://t0.tianditu.gov.cn/DataServer?T=cia_w&x={x}&y={y}&l={z}&tk=56b681ac3d1bc24b152aeddfa68a74e6', title: '注记' }
    ]
  },
  {
    key: 'gaodeSatellite',
    name: '高德卫星',
    img: '/public/gaode.png',
    layers: [
      { type: 'xyz', url: 'https://webst01.is.autonavi.com/appmaptile?style=6&x={x}&y={y}&z={z}', title: '底图' },
      { type: 'xyz', url: 'https://webst01.is.autonavi.com/appmaptile?style=8&x={x}&y={y}&z={z}', title: '注记' }
    ]
  },
  {
    key: 'VectorSatellite',
    name: '高德矢量',
    img: '/public/Vectors.png',
    layers: [
      { type: 'xyz', url: 'https://webst01.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}', title: '底图' }
    ]
  },
  {
    key: 'googleSatellite',
    name: '谷歌卫星',
    img: '/public/google.png',
    layers: [
      { type: 'xyz', url: 'https://mt0.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', title: '底图' },
      { type: 'xyz', url: 'https://mt0.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', title: '注记' }
    ]
  }
]