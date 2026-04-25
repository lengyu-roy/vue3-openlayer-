
<template>
  <div class="common-layout">
    <el-container class="full-height">
      <el-header>卫星遥感火情监测系统</el-header>
      <el-container>
        <!-- <Aside
          :show-fire-filter="showFireFilter"
          @toggle-fire-filter="handleToggleFireFilter"
        /> -->
        <Aside @showFireFilter="handleShowFireFilter" />
        <el-main class="no-padding">
          <!-- <MapContainer :show-fire-filter="showFireFilter" /> -->
          <MapContainer :showFireFilter="showFireFilter" @closeFireFilter="handleCloseFireFilter" />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Aside from './Aside.vue'
import MapContainer from '../MapContainer.vue'

const showFireFilter = ref(false)

// const handleToggleFireFilter = () => {
//   showFireFilter.value = !showFireFilter.value
// }
// +点击事件处理
const handleShowFireFilter = () => {
  showFireFilter.value = true
}
const handleCloseFireFilter = () => {
  showFireFilter.value = false
}
</script>

<style>

.common-layout {
  height: 100vh; 
  width: 100vw; 
  display: flex; 
  flex-direction: column; 
}

.el-container.full-height {
  height: 100%; 
  display: flex; 
  flex-direction: column; 
}

.el-header {
  font-family: SimSun, sans-serif;
  font-weight: bold;
  letter-spacing: 40px;
  font-style: normal;
  font-size: 35px;
  color: #ffffff;
  height: 80px;
  text-align: center;
  line-height: 80px;
  background-image: url('../../assets/header.png');
  background-color: #6b92c2;
  background-size: cover;
  background-position: center;
}

.el-main.no-padding {
  margin: 2px 2px;
  padding: 0;
}
</style>