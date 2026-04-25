<template>
  <div class="filter-panel">
    <el-card shadow="always">
      <!-- 关闭按钮 -->
      <div class="close-btn-wrapper">
        <el-button 
          type="danger" 
          size="small" 
          circle 
          @click="$emit('closeFireFilter')"
        >
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
      <el-form label-width="80px" size="small">

        <!-- 时间范围 -->
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="timeRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <!-- 行政区（可扩展为动态） -->
        <el-form-item label="行政区">
          <el-cascader
            v-model="district"
            :props="{
              lazy: true,
              lazyLoad: loadDistricts,
              value: 'value',
              label: 'label',
              children: 'children',
              leaf: 'leaf'
            }"
            @change="handleDistrictChange"
            placeholder="选择省/市/县"
            clearable
          />
        </el-form-item>

        <!-- 数据源 -->
        <el-form-item label="数据源">
          <el-select v-model="datasource" placeholder="请选择">
            <el-option label="全部" value="" />
            <el-option label="H9" value="1" />
            <el-option label="gk2a" value="7" />
          </el-select>
        </el-form-item>

        <!-- 按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            查询
          </el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>

      </el-form>
    </el-card>

    <!-- 火点图层 -->
    <FireLayer :geojson="geojsonData" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Close } from '@element-plus/icons-vue'
import axios from 'axios'
import FireLayer from '../layers/FireLayer.vue'
 
// 定义事件
const emit = defineEmits(['closeFireFilter'])

// 时间范围
const timeRange = ref([])

// 行政区（级联）
const district = ref([])

// 数据源
const datasource = ref('')

// loading状态
const loading = ref(false)

// GeoJSON数据
const geojsonData = ref(null)

/**
 * 行政区数据（示例）
 * 👉 后期建议你从后端获取
 */
// 行政区名称（用于接口查询）
const districtNames = ref([])

// 懒加载行政区
const loadDistricts = async (node, resolve) => {
  try {
    let parentId = null

    // 根节点 level = 0
    if (node.level !== 0) {
      parentId = node.value
    }

    const res = await axios.get(
      'http://127.0.0.1:8000/api/v1/districts',
      {
        params: {
          parent_id: parentId
        }
      }
    )

    resolve(res.data.data)

  } catch (err) {
    console.error('加载行政区失败', err)
    resolve([])
  }
}
// 行政区选项
const handleDistrictChange = (val, selectedData) => {
  // 取 label（名称）
  districtNames.value = selectedData.map(item => item.label)
}

/**
 * 查询
 */
const handleSearch = async () => {
  loading.value = true

  try {
    const [start, end] = timeRange.value || []

    const res = await axios.get(
      'http://127.0.0.1:8000/api/v1/fires',
      {
        params: {
          start_time: start,
          end_time: end,
          province: districtNames.value[0],
          city: districtNames.value[1],
          county: districtNames.value[2],
          datasource: datasource.value,
          limit: 1000,
          offset: 0
        }
      }
    )

    geojsonData.value = res.data.data

  } catch (err) {
    console.error('查询失败', err)
  } finally {
    loading.value = false
  }
}

/**
 * 重置
 */
const reset = () => {
  timeRange.value = []
  district.value = []
  datasource.value = ''
  geojsonData.value = null
  districtNames.value = []
}
</script>

<style scoped>
.filter-panel {
  position: absolute;
  bottom: 100px;
  left: 10px;
  width: 320px;
  z-index: 1000;
}
.close-btn-wrapper {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
}
</style>