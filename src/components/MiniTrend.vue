<script setup lang="ts">
import { computed } from 'vue'
import type { MetricKey } from '@/stores/wearables'

const props = defineProps<{ metric: MetricKey; values: number[] }>()
const levels = computed(() => {
  const min = Math.min(...props.values)
  const span = Math.max(1, Math.max(...props.values) - min)
  const range = props.metric === 'oxygen' ? 14 : props.metric === 'pulse' ? 32 : 43
  return props.values.map(value => Math.round(53 + (value - min) / span * range))
})

// Keep every sample on the curve. Only the joins between the daily points are smoothed.
const curve = computed(() => {
  const color = props.metric === 'oxygen' ? '#197ffd' : '#ff646b'
  const path = levels.value.map((v, index, points) => {
    const y = 83 - v * .8
    if (index === 0) return 'M0 ' + y
    const x = index * 34
    return 'C' + (x - 19) + ' ' + (83 - points[index - 1] * .8) + ' ' + (x - 15) + ' ' + y + ' ' + x + ' ' + y
  }).join(' ')
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 204 84" preserveAspectRatio="none">' +
    '<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop stop-color="' + color + '" stop-opacity=".28"/>' +
    '<stop offset="1" stop-color="' + color + '" stop-opacity=".03"/></linearGradient>' +
    '<path d="' + path + ' V84 H0 Z" fill="url(#t)"/><path d="' + path +
    '" fill="none" stroke="' + color + '" stroke-width="4"/></svg>'
  const bytes = Uint8Array.from(svg, character => character.charCodeAt(0))
  return 'data:image/svg+xml;base64,' + uni.arrayBufferToBase64(bytes.buffer)
})
</script>

<template>
  <view class="mini" aria-hidden="true">
    <view v-if="metric === 'sleep'" class="bars">
      <view v-for="(level, i) in levels" :key="i" class="bar" :style="{ height: level + '%' }" />
    </view>
    <image v-else :src="curve" mode="scaleToFill" class="curve" />
  </view>
</template>

<style scoped lang="scss">
.mini { width: 100%; height: 83rpx; display: flex; align-items: flex-end; }
.bars, .curve { display: flex; height: 100%; width: 100%; align-items: flex-end; justify-content: space-between; }
.curve { border-radius: 6rpx; }
.bar { width: 11.9%; border-radius: 10rpx 10rpx 6rpx 6rpx; background: linear-gradient(#c9cafc, #ddddff); }
.bar:last-child { background: linear-gradient(145deg, #493aff, #746bff); }
</style>
