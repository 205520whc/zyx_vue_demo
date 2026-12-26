<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import { useAgentStore } from '@/stores/agent'
import { openPage } from '@/utils/navigation'
import { useHealthStore } from '@/stores/health'
import { duration, isMetricKey, metricDate, metricReading, wearableFor, type MetricKey } from '@/stores/wearables'
import WeekTrend from './WeekTrend.vue'

const store = useHealthStore()
const key = ref<MetricKey>('sleep')
const day = ref(6)
onLoad(options => {
  if (isMetricKey(options?.metric)) key.value = options.metric
  const index = Number(options?.day)
  if (Number.isInteger(index) && index >= 0 && index < 7) day.value = index
})
watch(() => store.member.id, () => { day.value = 6 })

const metric = computed(() => metricReading(store.member.id, key.value, day.value))
const dates = Array.from({ length: 7 }, (_, index) => metricDate(index))
const deep = computed(() => wearableFor(store.member.id).deepHistory[day.value])
const readingTitle = computed(() => {
  if (day.value !== 6) return metric.value.date + ' ' + metric.value.label
  if (key.value === 'sleep') return '昨晚睡眠'
  if (key.value === 'respiration') return '夜间呼吸频率'
  return '今日' + metric.value.label
})
const heartRates = computed(() => (['resting', 'pulse'] as const).map(k => ({
  ...metricReading(store.member.id, k, day.value),
  title: k === 'resting' ? '静息心率' : day.value === 6 ? '当前心率' : '当日心率',
  hint: k === 'resting' ? '安静休息时' : day.value === 6 ? '最近一次测量' : '当日最近测量',
})))

function switchHeartRate(next: MetricKey) {
  if (next !== key.value) {
    uni.redirectTo({ url: '/pages/metrics/detail?metric=' + next + '&day=' + day.value })
  }
}

function ask() {
  useAgentStore().openMetric(key.value, day.value)
  openPage('chat')
}
</script>

<template>
  <PageShell mode="metrics" :title="metric.label">
    <scroll-view class="list" scroll-y :show-scrollbar="false">
      <view class="body">
        <view class="card main">
          <view class="row">
            <view class="heading">
              <image class="icon" :src="'/static/icons/' + key + '.svg'" mode="aspectFit" />
              <text>{{ readingTitle }}</text>
            </view>
            <text class="source">{{ metric.source }} · {{ metric.time }}</text>
          </view>
          <view class="reading" aria-live="polite">
            <template v-if="key === 'sleep'">
              <text>{{ Math.floor(metric.value / 60) }}</text>时<text>{{ metric.value % 60 }}</text>分
            </template>
            <template v-else><text>{{ metric.number }}</text>{{ metric.unit }}</template>
            <text v-if="key === 'temperature'" class="baseline">较个人基线</text>
          </view>
          <view class="row chart-heading">
            <view class="heading">近 7 天趋势</view>
            <text class="average">平均 {{ metric.averageText }}</text>
          </view>
          <WeekTrend :metric="key" :history="metric.history" :dates="dates" :color="metric.color"
            :selected="day" @select="day = $event" />
          <view class="summary">
            <view class="ai"><uni-icons type="chatbubble-filled" color="#008469" size="39rpx" />小亦 AI 解读</view>
            <text>{{ metric.insight }}</text>
          </view>
        </view>

        <view v-if="key === 'pulse' || key === 'resting'" class="card compare">
          <view class="heading">{{ key === 'resting' ? '为什么和' + heartRates[1].title + '不同？' : '心率和静息心率的区别' }}</view>
          <button v-for="item in heartRates" :key="item.key" class="heart-rate" :class="item.key"
            :disabled="item.key === key" @click="switchHeartRate(item.key)">
            <text class="label">{{ item.title }}</text>
            <text class="hint">{{ item.hint }}</text>
            <view class="number">{{ item.number }}<text class="unit">次/分</text></view>
            <view class="arrow" :class="{ hidden: item.key === key }" />
          </button>
        </view>
        <view v-else-if="key === 'sleep'" class="card explanation">
          <view class="heading">睡眠构成</view>
          <view class="track"><view :style="{ width: deep / metric.value * 100 + '%' }" /></view>
          <view class="row stages">
            <text>深睡 {{ duration(deep) }}</text>
            <text>浅睡 {{ duration(metric.value - deep) }}</text>
          </view>
          <view class="description">{{ metric.description }}</view>
        </view>
        <view v-else class="card explanation">
          <view class="heading">{{ metric.label }}说明</view>
          <view class="description">{{ metric.description }}</view>
        </view>
      </view>
    </scroll-view>
    <view class="footer">
      <view class="notice">数据仅供演示</view>
      <button class="ask" @click="ask">
        <uni-icons type="chatbubble" color="#ffffff" size="49rpx" />
        <text>问问小亦 AI</text>
      </button>
    </view>
  </PageShell>
</template>

<style lang="scss" scoped>
.list { flex: 1; min-height: 0; height: 0; }
.body { padding: 12rpx 23rpx 18rpx; color: #11191a; }
.card {
  padding: 28rpx 30rpx;
  border-radius: 32rpx;
  background: #fff;
  box-shadow: 0 8rpx 26rpx rgba(21,90,77,.074), 0 1rpx 7rpx rgba(23,80,75,.04);
  & + & { margin-top: 24rpx; }
}
.row { display: flex; align-items: center; justify-content: space-between; }
.heading { display: flex; align-items: center; gap: 14rpx; font-size: 38rpx; line-height: 54rpx; font-weight: 680; }
.icon { width: 55rpx; height: 55rpx; flex: none; }
.source { font-size: 26rpx; color: #53656d; white-space: nowrap; }
.reading {
  display: flex; align-items: baseline; margin: 16rpx 0 24rpx;
  font-size: 40rpx; font-weight: 600; line-height: 1.24;
  text { font-size: 90rpx; font-weight: 720; margin-right: 10rpx; letter-spacing: -2rpx; }
  text + text { margin-left: 16rpx; }
  .baseline { font-weight: 460; font-size: 28rpx; letter-spacing: 0; color: #56666a; }
}
.chart-heading { border-top: 1px solid #dde5e9; padding-top: 26rpx; }
.average { color: #415f5e; font-size: 29rpx; font-weight: 510; }
.summary {
  border-radius: 22rpx; padding: 21rpx 28rpx 24rpx; margin: 0 -9rpx;
  background: linear-gradient(111deg, #e0f9f2, #e8fcf8); line-height: 1.45;
  font-size: 31rpx;
}
.ai { display: flex; align-items: center; color: #007f66; gap: 14rpx; font-size: 33rpx; font-weight: 650; margin-bottom: 8rpx; }
.compare { padding: 24rpx 28rpx 12rpx; }
.compare .heading { margin-bottom: 14rpx; }
.heart-rate {
  display: flex; align-items: center; width: 100%; min-height: 103rpx;
  text-align: left; font-size: 31rpx;
  & + & { border-top: 1px solid #deeaeb; }
  &[disabled] { opacity: 1; color: #11191a; background-color: #fff; cursor: default; }
}
.label { width: 185rpx; font-weight: 610; }
.hint { flex: 1; font-size: 27rpx; color: #576970; }
.number { font-size: 40rpx; font-weight: 700; }
.unit { margin-left: 6rpx; font-size: 27rpx; font-weight: 570; }
.arrow { margin: 0 6rpx 0 18rpx; width: 17rpx; height: 17rpx; border: solid #586972; border-width: 3rpx 3rpx 0 0; transform: rotate(45deg); }
.hidden { visibility: hidden; }
.description { font-size: 30rpx; line-height: 1.65; color: #455962; margin-top: 15rpx; }
.track { margin: 25rpx 0 17rpx; height: 16rpx; border-radius: 16rpx; overflow: hidden; background: #c9c4fe; }
.track view { height: 100%; background: #7053ef; }
.stages {
  color: #354e58; font-size: 28rpx;
  text::before { content: ''; display: inline-block; width: 16rpx; height: 16rpx; border-radius: 50%; margin-right: 9rpx; background: #7053ef; }
  text:last-child::before { background: #c9c4fe; }
}
.footer { flex: none; padding: 6rpx 26rpx calc(27rpx + var(--safe-bottom, 0px)); }
.notice { color: #627574; font-size: 26rpx; text-align: center; margin-bottom: 20rpx; }
.ask {
  display: flex; align-items: center; justify-content: center; gap: 19rpx;
  background: linear-gradient(112deg, #00a37b, #008571);
  border-radius: 32rpx; line-height: 104rpx; color: #fff; font-size: 41rpx; font-weight: 650;
}
</style>
