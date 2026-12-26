<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useAgentStore } from '@/stores/agent'
import { reportLabel } from '@/utils/risks'

const props = defineProps<{ selected: string }>()
const emit = defineEmits<{ select: [id: string]; report: [] }>()
const agent = useAgentStore()
const entries = computed(() => {
  const reports = agent.reports
  const year = new Date(reports[0].created).getFullYear()
  const multipleYears = reports.some(report => new Date(report.created).getFullYear() !== year)
  return [...reports].reverse().map(report => {
    const label = reportLabel(report, reports)
    const [date, time] = label.split(' ')
    return { id: report.id, label, date: multipleYears ? date : date.slice(5), time }
  })
})
const current = computed(() => entries.value.findIndex(entry => entry.id === props.selected))
// Wait until the scroll view has initialized its default offset. Show three
// complete dates and keep the chosen one in the middle when possible.
const ready = ref(false)
onMounted(async () => {
  await nextTick()
  ready.value = true
})
const firstVisible = computed(() => Math.max(0, Math.min(current.value - 1, entries.value.length - 3)))
function select(index: number) {
  const entry = entries.value[index]
  if (entry) emit('select', index === entries.value.length - 1 ? '' : entry.id)
}
</script>

<template>
  <view class="timeline">
    <view class="top">
      <picker :value="current" :range="entries" range-key="label" @change="select(Number($event.detail.value))">
        <view class="picker">
          <uni-icons type="calendar" size="40rpx" color="#142625" />
          <text>评估时间轴</text>
          <view v-if="entries.length > 3" class="down" />
        </view>
      </picker>
      <button class="view-report" @click="emit('report')">查看报告<view class="arrow" /></button>
    </view>
    <scroll-view scroll-x :show-scrollbar="false" :scroll-into-view="ready ? 'assessment-' + firstVisible : ''">
      <view class="track" :style="{ width: Math.max(100, entries.length * 100 / 3) + '%' }">
        <button v-for="(entry, i) in entries" :id="'assessment-' + i" :key="entry.id"
          class="node" :class="{ active: entry.id === selected }"
          :aria-label="entry.label" :aria-pressed="entry.id === selected" @click="select(i)">
          <view class="dot" />
          <view class="date" :class="{ full: entry.date.length > 5, timed: entry.time }">
            <text>{{ entry.date }}</text>
            <text v-if="entry.time" class="time">{{ entry.time }}</text>
          </view>
        </button>
      </view>
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
.timeline {
  flex: none; margin: 6rpx 28rpx 25rpx; padding: 8rpx 10rpx 16rpx;
  border-radius: 30rpx; background: #fffffffa;
  box-shadow: 0 8rpx 22rpx #1c6b6412;
}
.top, .picker, .view-report, .node, .date { display: flex; align-items: center; }
.top { justify-content: space-between; padding: 0 22rpx; }
.picker, .view-report { gap: 12rpx; min-height: 67rpx; }
.picker { font-size: 35rpx; font-weight: 670; }
.view-report { font-size: 31rpx; font-weight: 620; color: #00846e; }
.arrow, .down {
  width: 16rpx; height: 16rpx;
  border-top: 4rpx solid; border-right: 4rpx solid; transform: rotate(45deg);
}
.down { transform: rotate(135deg); color: #47736e; margin-top: -6rpx; }
.track { display: flex; }
.node {
  flex: 1; position: relative; flex-direction: column; gap: 13rpx;
  padding: 17rpx 0 0; color: #566771;
  &::before {
    content: ''; position: absolute; top: 28rpx; left: 0; right: 0;
    height: 5rpx; background: #a6efde;
  }
  &:first-child::before { left: 50%; }
  &:last-child::before { right: 50%; }
}
.dot {
  position: relative; width: 27rpx; height: 27rpx; background: white;
  border: 3rpx solid; border-radius: 50%;
}
.date {
  height: 52rpx; justify-content: center; flex-direction: column;
  padding: 0 22rpx; font-size: 30rpx; font-weight: 600; line-height: 1;
  font-variant-numeric: tabular-nums; border-radius: 30rpx; white-space: nowrap;
  &.full, &.timed { font-size: 25rpx; padding: 0 14rpx; }
  .time { font-size: 21rpx; }
}
.active {
  .dot { background: #00997c; border-color: white; box-shadow: 0 0 0 8rpx #acf4df; }
  .date { background: #008971; color: white; }
}
</style>
