// composables/useMousePosition.js
import { ref, onUnmounted, watch } from 'vue';
import { transform } from 'ol/proj';

/**
 * 鼠标在地图上滑动时实时显示经纬度的组合式函数
 * @param {import('ol/Map').default|null} map - OpenLayers 地图实例（响应式或普通变量均可）
 * @returns {Object} { mouseLonLat, updateMap } - 经纬度显示文本 & 动态更新地图实例的方法
 */
export function useMousePosition(map) {
  // 显示的经纬度文本
  const mouseLonLat = ref('经度: --, 纬度: --');

  // 存储当前绑定的地图实例和事件处理函数，以便解绑
  let currentMap = null;
  let boundHandler = null;

  // 鼠标移动事件处理函数
  const handlePointerMove = (evt) => {
    const coordinate = evt.coordinate;
    if (!coordinate) return;

    try {
      // 将地图坐标（EPSG:3857）转换为经纬度（EPSG:4326）
      const lonLat = transform(coordinate, 'EPSG:3857', 'EPSG:4326');
      const lon = lonLat[0].toFixed(6);
      const lat = lonLat[1].toFixed(6);
      mouseLonLat.value = `经度: ${lon}, 纬度: ${lat}`;
    } catch (error) {
      console.warn('坐标转换失败', error);
      mouseLonLat.value = '经度: --, 纬度: --';
    }
  };

  // 绑定事件到地图实例
  const bindEvents = (mapInstance) => {
    if (!mapInstance) return;
    // 避免重复绑定
    if (currentMap === mapInstance && boundHandler) return;
    unbindEvents();
    mapInstance.on('pointermove', handlePointerMove);
    currentMap = mapInstance;
    boundHandler = handlePointerMove;
  };

  // 解绑事件
  const unbindEvents = () => {
    if (currentMap && boundHandler) {
      currentMap.un('pointermove', boundHandler);
      currentMap = null;
      boundHandler = null;
    }
  };

  // 监听 map 参数变化（如果传入的是响应式 ref）
  if (map && typeof map === 'object' && 'value' in map) {
    // 传入的是 ref
    watch(
      () => map.value,
      (newMap) => {
        if (newMap) bindEvents(newMap);
      },
      { immediate: true }
    );
  } else {
    // 传入的是普通地图实例
    if (map) bindEvents(map);
  }

  // 组件卸载时解绑
  onUnmounted(() => {
    unbindEvents();
  });

  // 返回经纬度 ref 和一个手动更新地图实例的方法（用于动态切换地图）
  return {
    mouseLonLat,
    updateMap: bindEvents,
  };
}