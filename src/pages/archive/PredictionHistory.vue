<script setup lang="ts">
import { computed } from 'vue'
import { useAgentStore } from '@/stores/agent'
import { diseases, useHealthStore } from '@/stores/health'
import { openRiskComparison, openRiskReport, openTwin } from '@/utils/navigation'
import { reportLabel, riskColors } from '@/utils/risks'

const health = useHealthStore()
const agent = useAgentStore()
const highlights = diseases.slice(0, 3)
const entries = computed(() => agent.reports.map(report => ({
  id: report.id,
  title: reportLabel(report, agent.reports),
  risks: report.member.risks,
})))
</script>

<template>
  <view class="predictions">
    <view class="heading">
      <text>{{ health.owner }}的预测报告</text>
      <text class="count">共 {{ entries.length }} 份</text>
    </view>
    <view class="caption">未来 3 年发病概率 · 示例数据</view>
    <view v-for="(entry, i) in entries" :key="entry.id" class="prediction" :class="{ latest: i === 0 }">
      <button class="summary" :aria-label="'查看 ' + entry.title + ' 的预测报告'" @click="openRiskReport(entry.id)">
        <view class="record">
          <image class="file" src="/static/icons/report-file.svg" mode="aspectFit" />
          <text class="date" :class="{ timed: entry.title.length > 10 }">{{ entry.title }}</text>
          <text v-if="i === 0" class="badge">最新</text>
          <view class="read">查看报告<view class="arrow" /></view>
        </view>
        <view class="highlights">
          <view v-for="(name, j) in highlights" :key="name" class="risk">
            <view class="value" :style="{ color: riskColors[j] }">{{ entry.risks[j] }}<text>%</text></view>
            <view class="name">{{ name }}</view>
          </view>
        </view>
      </button>
      <view v-if="i === 0" class="links">
        <button v-if="entries.length > 1" class="compare" @click="openRiskComparison(entry.id)">与上次对比</button>
        <button class="twin" @click="openTwin(entry.id)">查看数字孪生</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.predictions {
  padding: 32rpx 25rpx 24rpx;
  background: linear-gradient(#fff, #ffffff00 540rpx);
  color: #121919;
}
.heading, .record, .read, .highlights, .links { display: flex; align-items: center; }
.heading {
  justify-content: space-between; padding: 0 11rpx;
  font-size: 41rpx; line-height: 1.36; font-weight: 700;
}
.count, .caption { color: #596973; font-size: 29rpx; font-weight: 450; }
.caption { margin: 5rpx 11rpx 30rpx; }
.prediction {
  background: #fff; border: 2rpx solid transparent; border-radius: 28rpx;
  box-shadow: 0 7rpx 22rpx #15655712, 0 1rpx 5rpx #174f480d;
  & + & { margin-top: 21rpx; }
  &.latest { border-color: #00977d; background: linear-gradient(125deg, #fff, #e6fff7); }
}
.summary { display: block; width: 100%; padding: 22rpx 20rpx 25rpx; }
.record { gap: 14rpx; margin: 0 10rpx; font-weight: 660; line-height: 1.25; }
.file { flex: none; width: 49rpx; height: 62rpx; }
.date { font-size: 37rpx; font-variant-numeric: tabular-nums; }
.date.timed { font-size: 29rpx; }
.badge {
  flex: none; font-size: 26rpx; padding: 6rpx 12rpx; border-radius: 13rpx;
  background: #d3f9ec; color: #007961;
}
.read { flex: none; margin-left: auto; gap: 11rpx; color: #007c66; font-size: 31rpx; }
.arrow { width: 17rpx; height: 17rpx; border-top: 4rpx solid; border-right: 4rpx solid; transform: rotate(45deg); }
.highlights { margin-top: 23rpx; }
.risk { flex: 1; text-align: center; position: relative; }
.risk + .risk::before {
  content: ''; position: absolute; left: 0; top: 6rpx; bottom: 6rpx;
  border-left: 1px solid #cfdadd;
}
.value {
  font-size: 65rpx; font-weight: 700; line-height: 1.15;
  text { font-size: 47rpx; margin-left: 3rpx; }
}
.name { font-size: 32rpx; font-weight: 580; line-height: 1.32; }
.links {
  gap: 19rpx; padding: 9rpx 28rpx 27rpx;
  button { flex: 1; border-radius: 17rpx; font-size: 36rpx; font-weight: 640; line-height: 80rpx; }
}
.compare { color: #006b55; background: #d1f9ec; }
.twin { color: #fff; background: linear-gradient(110deg, #00a389, #008977); }
</style>
