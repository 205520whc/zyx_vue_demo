<script setup lang="ts">
import { computed } from 'vue'
import { diseases } from '@/stores/health'

const props = defineProps<{ risks: number[]; modelValue: number }>()
defineEmits<{ 'update:modelValue': [index: number] }>()
const icons = ['/static/icons/lungs.svg', '/static/icons/heart.svg', '/static/art/heartbeat.png']
const scale = computed(() => Math.max(10, Math.ceil(Math.max(...props.risks) / 10) * 10))
</script>

<template>
  <view class="chart">
    <button
      v-for="(name, index) in diseases"
      :key="name"
      class="disease"
      :class="['series-' + index, { active: modelValue === index }]"
      :aria-label="name + ' ' + risks[index] + '%，查看解读'"
      :aria-pressed="modelValue === index"
      @click="$emit('update:modelValue', index)"
    >
      <image class="icon" :src="icons[index]" mode="aspectFit" />
      <view class="metric">
        <text class="name">{{ name }}</text>
        <view class="track">
          <view class="bar" :style="{ width: risks[index] / scale * 100 + '%' }" />
        </view>
      </view>
      <view class="value">{{ risks[index] }}<text>%</text></view>
    </button>
    <view class="legend">
      <text>点选病种查看解读</text>
      <text>图表范围 0–{{ scale }}%</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.chart {
  overflow: hidden;
  border-radius: 32rpx;
  box-shadow: 0 9rpx 26rpx #24695d16;
  background: white;
}
.disease {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0 30rpx;
  height: 157rpx;
  color: #ef7d1a;
  &.series-1 { color: #00aa8c; }
  &.series-2 { color: #2698e8; }
  &.active {
    background: linear-gradient(90deg, #ebfaf6, #fff 70%);
    &::before {
      content: '';
      position: absolute;
      left: 0;
      width: 7rpx;
      height: 76rpx;
      border-radius: 0 6rpx 6rpx 0;
      background: #008e7c;
    }
  }
  & + &::after {
    content: '';
    position: absolute;
    left: 172rpx;
    top: 0;
    width: auto;
    right: 30rpx;
    height: 1px;
    transform: none;
    background: #edf2f2;
  }
}
.icon {
  flex: none;
  width: 116rpx;
  height: 116rpx;
  margin-right: 26rpx;
}
.metric {
  flex: 1;
  text-align: left;
}
.name { font-weight: 650; font-size: 38rpx; line-height: 52rpx; color: #162320; }
.track, .bar { height: 21rpx; border-radius: 20rpx; }
.track { background: #e6ecef; margin-top: 14rpx; }
.bar {
  transition: width .25s ease;
  background: linear-gradient(90deg, currentColor, #ffffff42), currentColor;
}
.value {
  width: 154rpx;
  white-space: nowrap;
  flex-shrink: 0;
  text-align: right;
  font-size: 66rpx;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text { font-size: 44rpx; margin-left: 2rpx; }
}
.legend {
  padding: 18rpx 30rpx;
  display: flex;
  justify-content: space-between;
  border-top: 1px solid #edf2f2;
  color: #6a7e7e;
  font-size: 23rpx;
  line-height: 32rpx;
}
</style>
