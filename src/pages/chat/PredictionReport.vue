<script setup lang="ts">
import { computed } from 'vue'
import { diseases, useHealthStore } from '@/stores/health'

const props = defineProps<{ risks: number[]; caption?: string }>()
const emit = defineEmits<{ open: []; ask: [text: string] }>()
const store = useHealthStore()
const who = computed(() => store.member.id === 'self' ? '您' : store.member.label)
const icons = ['/static/icons/lungs.svg', '/static/icons/heart.svg', '/static/art/heartbeat.png']
// Match the full report's scale and show it next to the chart.
const scale = computed(() => Math.max(10, Math.ceil(Math.max(...props.risks) / 10) * 10))

function ask(index: number) {
  emit('ask', diseases[index] + ' ' + props.risks[index] + '% 是什么意思？')
}
</script>

<template>
  <view class="prediction-report">
    <view class="intro">
      <image class="avatar" src="/static/art/assistant.png" mode="aspectFit" />
      <view class="bubble">{{ caption || who + '的预测报告已生成。' }}</view>
    </view>
    <view class="card">
      <view class="heading">
        <image class="doc" src="/static/icons/analysis.svg" mode="aspectFit" />
        <text>未来 3 年发病概率</text>
        <text class="badge">模拟数据</text>
      </view>
      <button
        v-for="(name, index) in diseases" :key="name"
        class="risk-row" :class="'risk-' + index"
        :aria-label="name + ' ' + risks[index] + '%，询问小亦 AI'"
        @click="ask(index)"
      >
        <image class="organ" :src="icons[index]" mode="aspectFit" />
        <text class="disease">{{ name }}</text>
        <view class="track">
          <view class="bar" :style="{ width: risks[index] / scale * 100 + '%' }" />
        </view>
        <view class="percent">{{ risks[index] }}<text>%</text></view>
      </button>
      <view class="notice">
        <text>图表范围 0–{{ scale }}%</text>
        <text>仅供演示，不用于诊断</text>
      </view>
      <button class="open-report" @click="emit('open')">
        查看完整报告<view class="chevron" />
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.prediction-report { padding: 12rpx 24rpx; color: #101719; }
.intro { display: flex; align-items: flex-start; margin-bottom: 22rpx; }
.avatar { width: 76rpx; height: 76rpx; flex: none; margin-right: 18rpx; }
.bubble, .card {
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 6rpx 20rpx rgba(27, 112, 97, .1);
}
.bubble { padding: 16rpx 27rpx; font-size: 32rpx; line-height: 44rpx; overflow-wrap: anywhere; }
.card { padding: 26rpx 22rpx 22rpx; }
.heading {
  display: flex;
  align-items: center;
  padding: 0 6rpx;
  margin-bottom: 18rpx;
  font-size: 38rpx;
  font-weight: 680;
}
.doc { width: 52rpx; height: 52rpx; margin-right: 20rpx; }
.badge {
  margin-left: auto;
  padding: 6rpx 18rpx;
  border-radius: 36rpx;
  background: #d2faed;
  color: #00735e;
  font-size: 26rpx;
  font-weight: 580;
}
.risk-row {
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 88rpx;
  padding: 0 6rpx;
  text-align: left;
  color: #f57c0a;
  &.risk-1 { color: #00a383; }
  &.risk-2 { color: #287ff4; }
}
.organ { width: 68rpx; height: 68rpx; flex: none; margin-right: 23rpx; }
.disease {
  flex: none;
  width: 135rpx;
  font-size: 35rpx;
  font-weight: 650;
  color: #101719;
}
.track, .bar { height: 21rpx; border-radius: 22rpx; }
.track { flex: 1; background: #e1e8ed; }
.bar { background: linear-gradient(100deg, #ffffff18, #ffffff04), currentColor; }
.percent {
  flex: none;
  text-align: right;
  font-size: 55rpx;
  line-height: 1.1;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  min-width: 132rpx;
  padding-left: 8rpx;
  white-space: nowrap;
  text { font-size: 41rpx; }
}
.notice {
  border-top: 1px solid #dde6e9;
  margin: 14rpx 6rpx 0;
  padding: 14rpx 0 18rpx;
  display: flex;
  justify-content: space-between;
  color: #617078;
  font-size: 25rpx;
}
.open-report {
  width: 100%;
  height: 84rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24rpx;
  color: #fff;
  background: linear-gradient(100deg, #00a388, #008976);
  font-size: 35rpx;
  font-weight: 650;
}
.chevron {
  width: 18rpx;
  height: 18rpx;
  margin-left: 18rpx;
  border: solid currentColor;
  border-width: 4rpx 4rpx 0 0;
  transform: rotate(45deg);
}
</style>
