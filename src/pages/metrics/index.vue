<script setup lang="ts">
import { computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import TodayReadings from '@/components/TodayReadings.vue'
import { useHealthStore } from '@/stores/health'
import { activityMetrics, bodyMetrics, isMetricKey, metricReading, wearableFor } from '@/stores/wearables'
import { openMetric, openPage } from '@/utils/navigation'

const store = useHealthStore()
const activity = computed(() => activityMetrics.map(key => metricReading(store.member.id, key)))
const vitals = computed(() => bodyMetrics.map(key => metricReading(store.member.id, key)))
const syncTime = computed(() => wearableFor(store.member.id).pulseTime)

// Keep links from the previous three-metric page working.
onLoad(options => {
  if (isMetricKey(options?.metric)) uni.redirectTo({ url: '/pages/metrics/detail?metric=' + options.metric })
})
</script>

<template>
  <PageShell mode="metrics" :title="store.owner + '的健康数据'" action-label="设备管理" @action="openPage('devices')">
    <scroll-view class="list" scroll-y :show-scrollbar="false">
      <view class="body">
        <button class="sync" aria-label="查看手表与戒指的同步详情" @click="openPage('devices')">
          <image src="/static/art/watch.png" mode="aspectFit" />
          <image src="/static/art/ring.png" mode="aspectFit" />
          <text>手表与戒指已同步 · {{ syncTime }}</text>
          <!-- #ifdef MP-WEIXIN -->
          <text class="devices">设备管理</text>
          <!-- #endif -->
        </button>

        <view class="card overview">
          <view class="heading">今日概览<text class="caption">示例数据</text></view>
          <TodayReadings />
        </view>
        <view class="card activity">
          <view class="heading">今日活动<text class="caption">智能手表</text></view>
          <view class="tiles">
            <button v-for="m in activity" :key="m.key" :class="['tile', m.key]"
              :aria-label="m.label + ' ' + m.formatted + '，查看趋势'" @click="openMetric(m.key)">
              <view class="name">
                <image :src="'/static/icons/' + m.key + '.svg'" mode="aspectFit" />
                <text>{{ m.label }}</text>
              </view>
              <view class="reading">{{ m.number }}<text class="unit">{{ m.unit }}</text></view>
            </button>
          </view>
        </view>
        <view class="card body-metrics">
          <view class="heading">身体指标</view>
          <button v-for="m in vitals" :key="m.key" :class="['item', m.key]"
            :aria-label="m.label + ' ' + m.formatted + '，查看趋势'" @click="openMetric(m.key)">
            <image :src="'/static/icons/' + m.key + '.svg'" mode="aspectFit" />
            <view class="label">
              <text>{{ m.label }}</text>
              <view v-if="m.key === 'temperature'" class="note">较个人基线</view>
            </view>
            <view class="reading">{{ m.number }}<text class="unit">{{ m.unit }}</text></view>
            <view class="chevron" />
          </button>
        </view>
      </view>
    </scroll-view>
  </PageShell>
</template>

<style lang="scss" scoped>
.list { flex: 1; min-height: 0; height: 0; }
.body {
  --extra: 0px;
  padding: 0 24rpx calc(29rpx + var(--safe-bottom, 0px));
  color: #13191a;
  /* #ifdef H5 */
  /* Fit short screens by changing spacing while keeping the data the same size. */
  @supports (height: 100dvh) {
    --extra: clamp(-17rpx, (100dvh - 1544rpx - env(safe-area-inset-top, 0px) - var(--safe-bottom)) / 12, 7rpx);
  }
  /* #endif */
}
.sync {
  display: flex; width: 100%; justify-content: center; align-items: center;
  color: #536a6c; font-size: 27rpx; font-weight: 510; line-height: 1.2;
  padding: 0 0 calc(21rpx + var(--extra) / 2);
  image { width: 65rpx; height: 69rpx; margin-right: 12rpx; }
  image + image { margin-right: 21rpx; }
}
.devices { color: #007860; font-weight: 600; margin-left: 20rpx; }
.card {
  background: #fff; padding: calc(25rpx + var(--extra) / 2) 28rpx calc(30rpx + var(--extra)); border-radius: 32rpx;
  box-shadow: 0 8rpx 25rpx rgba(25,91,78,.075), 0 1rpx 6rpx rgba(25,91,78,.035);
  & + & { margin-top: calc(23rpx + var(--extra) / 2); }
}
.heading {
  font-size: 40rpx; font-weight: 700; line-height: 55rpx;
  display: flex; justify-content: space-between; align-items: center;
}
.caption { color: #59676e; font-size: 26rpx; font-weight: 510; }
.activity { padding-bottom: 12rpx; }
.tiles { display: flex; flex-wrap: wrap; margin-top: 12rpx; }
.tile {
  width: 50%; text-align: left; padding: calc(16rpx + var(--extra) / 2) 0 calc(17rpx + var(--extra) / 2) 17rpx;
  &:nth-child(even) { border-left: 1px solid #dae4e7; padding-left: 40rpx; }
  &:nth-child(n+3) { border-top: 1px solid #dae4e7; }
}
.name {
  display: flex; align-items: center; gap: 16rpx;
  font-size: 30rpx; font-weight: 590; margin-bottom: 6rpx;
  image { width: 44rpx; height: 44rpx; }
}
.reading {
  display: flex; align-items: baseline; font-size: 59rpx;
  font-weight: 700; line-height: 1.23; letter-spacing: -1rpx;
}
.unit { margin-left: 11rpx; font-size: 31rpx; font-weight: 570; letter-spacing: 0; }
.body-metrics {
  padding-bottom: 14rpx;
  .heading { margin-bottom: 11rpx; }
}
.item {
  width: 100%; display: flex; align-items: center; min-height: calc(96rpx + var(--extra));
  gap: 20rpx; padding: 10rpx 6rpx;
  & + & { border-top: 1px solid #dde6e8; }
  image { width: 50rpx; height: 50rpx; }
  .label { flex: 1; text-align: left; line-height: 1.27; font-size: 32rpx; font-weight: 590; }
  .reading { font-size: 47rpx; letter-spacing: 0; }
  .unit { margin-left: 9rpx; font-size: 28rpx; }
}
.note { color: #596c73; font-size: 25rpx; margin-top: 2rpx; font-weight: 460; }
.chevron {
  width: 18rpx; height: 18rpx; margin: 0 8rpx 0 9rpx;
  border: solid #506469; border-width: 3rpx 3rpx 0 0; transform: rotate(45deg);
}
</style>
