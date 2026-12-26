<script setup lang="ts">
import { computed } from 'vue'
import { coreMetrics, metricReading } from '@/stores/wearables'
import { useHealthStore } from '@/stores/health'
import { openMetric } from '@/utils/navigation'
import MiniTrend from './MiniTrend.vue'

defineProps<{ withSource?: boolean }>()
const store = useHealthStore()
const readings = computed(() => coreMetrics.map(key => metricReading(store.member.id, key)))
</script>

<template>
  <view class="readings" :class="{ compact: !withSource }">
    <button v-for="m in readings" :key="m.key" :class="['reading', m.key]"
      :aria-label="m.label + ' ' + m.formatted + '，查看趋势'" @click="openMetric(m.key)">
      <view class="metric-name">
        <image :src="'/static/icons/' + m.key + '.svg'" />
        <text>{{ m.key === 'sleep' ? '昨晚睡眠' : m.label }}</text>
      </view>
      <view v-if="m.key === 'sleep'" class="number">
        <text>{{ Math.floor(m.value / 60) }}</text><text class="unit">时</text>
        <text>{{ m.value % 60 }}</text><text class="unit">分</text>
      </view>
      <view v-else class="number">
        <text>{{ m.number }}</text><text class="unit">{{ m.unit }}</text>
      </view>
      <MiniTrend :metric="m.key" :values="m.history" />
      <view v-if="withSource" class="source">{{ m.key === 'sleep' ? m.source : '手表 · ' + m.time }}</view>
    </button>
  </view>
</template>

<style scoped lang="scss">
.readings {
  display: flex;
  margin: calc(30rpx + var(--room, 0px)) -18rpx 0;
}
.reading {
  width: 33.333%;
  padding: 0 16rpx;
  & + & { border-left: 1px solid #dae2e6; }
}
.metric-name {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 44rpx;
  white-space: nowrap;
  font-size: 29rpx;
  font-weight: 600;
  image { flex: none; width: 42rpx; height: 42rpx; margin-right: 10rpx; }
}
.number {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin: 13rpx 0 calc(23rpx + var(--room, 0px));
  font-weight: 720;
  line-height: 70rpx;
  font-size: 59rpx;
  letter-spacing: -1rpx;
}
.unit { font-size: 30rpx; font-weight: 600; margin: 0 3rpx; white-space: nowrap; }
.oxygen .unit { font-size: 40rpx; }
.pulse .unit { margin-left: 8rpx; }
.source { color: #606b73; font-size: 27rpx; line-height: 41rpx; font-weight: 500; margin-top: 14rpx; white-space: nowrap; }
.compact {
  margin-top: calc(22rpx + var(--extra, 0px) / 2);
  .number { margin: calc(12rpx + var(--extra, 0px) / 3) 0 calc(13rpx + var(--extra, 0px) / 3); }
  .reading { padding: 0 14rpx; }
}
</style>
