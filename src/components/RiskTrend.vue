<script setup lang="ts">
import { computed } from 'vue'
import type { Prediction } from '@/stores/agent'
import { reportDate, reportLabel, riskColors } from '@/utils/risks'

// Reports arrive newest first, starting at the date being interpreted.
const props = defineProps<{ reports: Prediction[]; disease: number }>()
const color = computed(() => riskColors[props.disease])
const points = computed(() => {
  const items = props.reports.slice(0, 3).reverse()
  const year = new Date(items[0].created).getFullYear()
  const sameYear = items.every(item => new Date(item.created).getFullYear() === year)
  const values = items.map(item => item.member.risks[props.disease])
  const max = Math.max(.1, ...values)
  return items.map((item, i) => {
    const label = reportLabel(item, props.reports)
    const date = reportDate(item.created)
    return {
      id: item.id,
      value: values[i],
      date: sameYear ? date.slice(5) : date,
      time: label.slice(date.length).trim(),
      x: i / Math.max(1, items.length - 1) * 100,
      y: 95 - 85 * values[i] / max,
    }
  })
})

// The SVG and the native text markers share percentage coordinates. Keep the
// curve monotone between measured points, even when the trend changes direction.
const line = computed(() => {
  const samples = points.value
  const path = samples.map(({ x, y }, i) => {
    if (!i) return 'M0 ' + y
    const last = samples[i - 1]
    const cx = (last.x + x) / 2
    return `C${cx} ${last.y} ${cx} ${y} ${x} ${y}`
  }).join(' ')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="${color.value}" stop-opacity=".26"/>
      <stop offset="1" stop-color="${color.value}" stop-opacity=".035"/>
    </linearGradient>
    <path d="${path} V100 H0 Z" fill="url(#area)"/>
    <path d="${path}" fill="none" stroke="${color.value}" stroke-width="2.6" vector-effect="non-scaling-stroke"/>
  </svg>`
  const bytes = Uint8Array.from(svg, c => c.charCodeAt(0))
  return 'data:image/svg+xml;base64,' + uni.arrayBufferToBase64(bytes.buffer)
})
</script>

<template>
  <view class="trend">
    <view class="title">{{ reports.length > 3 ? '最近 3 次评估' : '历次评估' }}</view>
    <view v-if="reports.length === 1" class="empty">本次为首次评估，暂无更早的报告可供对比。</view>
    <view v-else class="plot">
      <image class="line" mode="scaleToFill" :src="line" aria-hidden="true" />
      <view v-for="point in points" :key="point.id" class="column" :style="{ left: point.x + '%' }">
        <view class="point" :style="{ top: point.y + '%', borderColor: color }">
          <text class="number">{{ point.value }}%</text>
        </view>
        <view class="date">{{ point.date }}<view v-if="point.time">{{ point.time }}</view></view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.title { font-size: 35rpx; line-height: 51rpx; font-weight: 680; }
.empty { color: #586678; font-size: 28rpx; padding: 16rpx 0 40rpx; }
.plot { position: relative; height: 180rpx; margin: 55rpx 14% 92rpx; font-variant-numeric: tabular-nums; }
.line { position: absolute; inset: 0; width: 100%; height: 100%; }
.column { position: absolute; top: 0; height: 100%; }
.point {
  position: absolute;
  transform: translate(-50%, -50%);
  border: 6rpx solid; border-radius: 50%; background: white;
  width: 26rpx; height: 26rpx;
}
.number {
  position: absolute; left: 50%; bottom: 17rpx; transform: translateX(-50%);
  font-size: 34rpx; font-weight: 670; line-height: 47rpx; white-space: nowrap;
}
.date {
  position: absolute; top: 100%; margin-top: 10rpx; transform: translateX(-50%);
  text-align: center; color: #626c73; white-space: nowrap; font-size: 26rpx; line-height: 35rpx;
}
</style>
