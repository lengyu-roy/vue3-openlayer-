<!-- ：width 动态绑定 width 属性  -->
<template>
  <el-aside :width="isCollapsed ? '64px' : '240px'" class="custom-aside">
    <!-- Logo 区域 -->
    <div class="logo-area" v-if="!isCollapsed">
      <span>目录</span>
    </div>
    <div class="logo-area-mini" v-else>
      <span>DIR</span>
    </div>

    <!-- 
    isCollapsed	是否折叠菜单
        false	禁用折叠动画
        activeMenu	默认激活的菜单项 -->
    <el-menu
      :collapse="isCollapsed"  
      :collapse-transition="false" 
      :default-active="activeMenu" 
      background-color="#4d555e" 
      text-color="#ffffff"
      active-text-color="#ffd04b"
      class="el-menu-vertical"
    >
      <!-- 1. 普通菜单项（无子菜单） -->
      <el-menu-item index="1">
        <el-icon><House /></el-icon>
        <span>首页</span>
      </el-menu-item>

      <!-- 2. 带子菜单的项：影像管理 -->
      <el-sub-menu index="2">
        <template #title>
          <el-icon><Picture /></el-icon>
          <span>影像管理</span>
        </template>
        <el-menu-item index="2-1">影像上传</el-menu-item>
        <el-menu-item index="2-2">影像列表</el-menu-item>
        <el-menu-item index="2-3">影像分类</el-menu-item>
      </el-sub-menu>

      <!-- 3. 带子菜单的项：地图浏览 -->
      <el-sub-menu index="3">
        <template #title>
          <el-icon><MapLocation /></el-icon>
          <span>地图浏览</span>
        </template>
        <el-menu-item index="3-1">基础地图</el-menu-item>
        <el-menu-item index="3-2">卫星图层</el-menu-item>
        <el-sub-menu index="3-3">  <!-- 二级子菜单 -->
          <template #title>历史影像</template>
          <el-menu-item index="3-3-1">2023年</el-menu-item>
          <el-menu-item index="3-3-2">2024年</el-menu-item>
        </el-sub-menu>
      </el-sub-menu>

      <el-sub-menu index="4">
        <template #title>
          <el-icon><View /></el-icon>
          <span>位置搜索</span>
        </template>
        <el-menu-item index="4-1">行政区划</el-menu-item>
        <!-- <el-menu-item index="4-2">经纬度查询火点</el-menu-item> -->
         <el-menu-item index="4-2" @click="handleFireFilterClick">经纬度查询火点</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="5">
        <template #title>
          <el-icon><View /></el-icon>
          <span>农作物管理</span>
        </template>
        <el-menu-item index="5-1">农田焚烧</el-menu-item>
        <el-menu-item index="5-2">秸秆处置</el-menu-item>
      </el-sub-menu>

      <!-- 6. 普通菜单项 -->
      <el-menu-item index="6">
        <el-icon><Setting /></el-icon>
        <span>系统设置</span>
      </el-menu-item>
    </el-menu>

    <!-- 折叠按钮 -->
    <div class="collapse-btn" @click="toggleSidebar">
      <el-icon><Fold v-if="!isCollapsed" /><Expand v-else /></el-icon>
    </div>
  </el-aside>
</template>

<script setup>
import { ref } from 'vue'
import { House, Picture, MapLocation,View, Setting, Fold, Expand } from '@element-plus/icons-vue'
import VectorLayerControl from './VectorLayerControl.vue'
const isCollapsed = ref(false)
const activeMenu = ref('1')

// +定义事件
const emit = defineEmits(['showFireFilter'])

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}
// +点击事件处理
const handleFireFilterClick = () => {
  emit('showFireFilter')
}

</script>

<style scoped>
.custom-aside {
  height: calc(100vh - 80px);
  background-color: #4d555e;
  transition: width 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
}

.logo-area,
.logo-area-mini {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  color: white;
  background-color: #3a4249;
  white-space: nowrap;
}

.logo-area-mini {
  font-size: 18px;
}

.el-menu-vertical {
  border-right: none;
  flex: 1;
  background-color: #4d555e;
}

.collapse-btn {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  background-color: #3a4249;
  transition: background-color 0.2s;
}
.collapse-btn:hover {
  background-color: #2c333a;
}

/* 折叠时，子菜单的弹出样式（Element Plus 自带悬浮效果，无需额外代码） */
</style>