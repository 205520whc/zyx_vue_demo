<script setup lang="ts">
import { computed } from 'vue'
import { activityMetrics, type MetricKey } from '@/stores/wearables'

const props = defineProps<{
  metric: MetricKey
  history: number[]
  dates: string[]
  selected: number
  color: string
}>()
defineEmits<{ select: [index: number] }>()

const bars = computed(() => props.metric === 'sleep' || activityMetrics.some(key => key === props.metric))

// Anchor totals at zero. Centre line charts on the week's range with room for the markers.
// Work in whole hours or tenths for metrics that need those tick intervals.
const scale = computed(() => {
  const unit = props.metric === 'sleep' ? 60
    : ['temperature', 'distance', 'respiration'].includes(props.metric) ? 0.1 : 1
  const low = bars.value ? 0 : Math.min(...props.history) / unit
  const high = Math.max(...props.history) / unit
  const target = bars.value ? Math.max(1, high / 3) : Math.floor((high - low) / 2) + 1
  const magnitude = 10 ** Math.floor(Math.log10(target))
  const step = [1, 2, 3, 4, 5, 8, 10].find(n => n * magnitude >= target)! * magnitude
  let min = bars.value ? 0 : Math.round((low + high - 3 * step) / (2 * step)) * step
  if (props.metric === 'oxygen') min = Math.min(min, 100 - 3 * step)
  if (props.metric !== 'temperature') min = Math.max(0, min)
  return { min: min * unit, step: step * unit }
})

const ticks = computed(() => {
  const { min, step } = scale.value
  return [3, 2, 1, 0].map(i => {
    const value = Math.round((min + i * step) * 10) / 10
    if (props.metric === 'sleep') return value / 60 + 'h'
    if (props.metric === 'oxygen') return value + '%'
    return props.metric === 'temperature' && value > 0 ? '+' + value : String(value)
  })
})

const points = computed(() => {
  const { min, step } = scale.value
  return props.history.map(value => Math.max(0, Math.min(1, (value - min) / (step * 3))))
})

// Use one 100-unit column per date. Flatten the tangent at local extrema so the
// smoothed curve passes through each actual reading without creating extra peaks.
const line = computed(() => {
  const y = points.value.map(h => (1 - h) * 240)
  const tangent = y.map((v, i) => {
    const left = v - y[i - 1]
    const right = y[i + 1] - v
    return left * right > 0 ? 2 * left * right / (left + right) : 0
  })
  let path = 'M50 ' + y[0]
  for (let i = 1; i < y.length; i++) {
    const x = 100 * i + 50
    path += ' C' + (x - 66) + ' ' + (y[i - 1] + tangent[i - 1] / 3)
      + ' ' + (x - 34) + ' ' + (y[i] - tangent[i] / 3) + ' ' + x + ' ' + y[i]
  }
  const width = y.length * 100
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 240" preserveAspectRatio="none">
    <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="${props.color}" stop-opacity=".24"/>
      <stop offset="1" stop-color="${props.color}" stop-opacity=".035"/>
    </linearGradient>
    <path d="${path} V240 H50 Z" fill="url(#fill)"/>
    <path d="${path}" fill="none" stroke="${props.color}" stroke-width="5"/>
  </svg>`
  const bytes = Uint8Array.from(svg, c => c.charCodeAt(0))
  return 'data:image/svg+xml;base64,' + uni.arrayBufferToBase64(bytes.buffer)
})
</script>

<template>
  <view class="trend" :class="{ wide: metric === 'steps' }">
    <view v-for="(tick, index) in ticks" :key="tick" class="grid" :style="{ top: index / 3 * 100 + '%' }">
      <text>{{ tick }}</text>
    </view>
    <image v-if="!bars" class="line" :src="line" mode="scaleToFill" />
    <button
      v-for="(point, index) in points" :key="index" class="column"
      :aria-label="dates[index] + '的记录'" :aria-pressed="index === selected"
      @click="$emit('select', index)"
    >
      <view class="plot">
        <view v-if="bars" class="bar" :style="{ height: point * 100 + '%', backgroundColor: color, opacity: selected === index ? 1 : .32 }" />
        <view v-else class="point" :class="{ active: selected === index }"
          :style="{ bottom: point * 100 + '%', borderColor: color, backgroundColor: selected === index ? color : '#fff' }" />
      </view>
      <text class="date" :style="{ color: selected === index ? color : '#65757b', fontWeight: selected === index ? 650 : 400 }">{{ dates[index] }}</text>
    </button>
  </view>
</template>

<style scoped lang="scss">
$plot-height: 232rpx;
$date-height: 70rpx;
.trend {
  position: relative;
  display: flex;
  height: $plot-height;
  margin: 42rpx 0 78rpx 67rpx;
  font-size: 24rpx;
  font-variant-numeric: tabular-nums;
  &.wide { margin-left: 90rpx; }
}
.grid {
  position: absolute;
  width: 100%;
  border-top: 1px dashed #dbe4e7;
  text {
    position: absolute;
    right: 100%;
    top: 0;
    color: #61737a;
    margin-right: 12rpx;
    white-space: nowrap;
    transform: translateY(-50%);
  }
}
.line { position: absolute; inset: 0; width: 100%; height: 100%; }
.column {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: visible;
  height: $plot-height + $date-height;
}
.plot {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  height: $plot-height;
}
.bar { width: 42rpx; border-radius: 12rpx 12rpx 2rpx 2rpx; }
.point {
  position: absolute;
  left: 50%;
  transform: translate(-50%, 50%);
  border-radius: 50%;
  border: 4rpx solid;
  width: 22rpx;
  height: 22rpx;
  &.active { width: 29rpx; height: 29rpx; box-shadow: 0 0 0 3rpx white; }
}
.date { display: block; line-height: $date-height; white-space: nowrap; }
</style>
