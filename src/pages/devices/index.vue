<script lang="ts">
import { reactive } from 'vue'

// Demo replacements last only for this session, separately for each family member.
const pairings = reactive<Record<string, number>>({})
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PageShell from '@/components/PageShell.vue'
import { useHealthStore } from '@/stores/health'
import { metricKeys, metricReading, wearableFor } from '@/stores/wearables'

const store = useHealthStore()
const own = computed(() => store.member.id === 'self')
const expanded = ref('')
const deviceNames = ['智能手表', '智能戒指']
const devices = computed(() => {
  const id = store.member.id
  const d = wearableFor(id)
  const readings = metricKeys.map(key => metricReading(id, key))
  return [
    { key: 'watch', name: deviceNames[0], time: d.pulseTime, charge: 82, summary: '心率与活动' },
    { key: 'ring', name: deviceNames[1], time: d.sleepTime, charge: 64, summary: '睡眠与体征' },
  ].map(device => {
    const items = readings.filter(item => item.source === device.name)
    return {
      ...device,
      version: pairings[id + device.key] ?? 1,
      readings: items,
      scope: items.map(item => item.label).join('、'),
    }
  })
})

watch(() => store.member.id, () => { expanded.value = '' })
function toggle(key: string) {
  expanded.value = expanded.value === key ? '' : key
}

function pairDevice() {
  const member = store.member.id
  const owner = store.owner
  uni.showActionSheet({
    itemList: deviceNames.map(name => '模拟配对' + name),
    success({ tapIndex }) {
      if (member !== store.member.id) return
      const device = devices.value[tapIndex]
      uni.showModal({
        title: '更换' + owner + '的' + device.name,
        content: '模拟配对将替换当前示例设备，保留演示读数，不会连接真实设备。',
        confirmText: '模拟配对',
        confirmColor: '#008e7c',
        success({ confirm }) {
          if (!confirm || member !== store.member.id) return
          pairings[member + device.key] = device.version + 1
          expanded.value = device.key
          uni.showToast({ title: '模拟配对成功', icon: 'success' })
        },
      })
    },
  })
}
</script>

<template>
  <PageShell mode="devices" :title="store.owner + '的设备'">
    <scroll-view class="list" scroll-y :show-scrollbar="false"
      :scroll-into-view="expanded ? 'section-' + expanded : ''" scroll-with-animation>
      <view class="body">
        <view v-for="device in devices" :id="'section-' + device.key" :key="device.key" class="card">
          <button class="device" :aria-expanded="expanded === device.key" @click="toggle(device.key)">
            <image class="product" :src="'/static/art/' + device.key + '.png'" mode="aspectFit" />
            <view class="info">
              <view class="heading">{{ device.name }}<text v-if="device.version > 1" class="badge">已更换</text></view>
              <view class="status">
                <text class="dot" />已同步
                <view class="battery"><view :style="{ width: device.charge + '%' }" /></view>
                <text>{{ device.charge }}%</text>
              </view>
              <view>{{ device.summary }} · {{ device.readings.length }} 项</view>
              <view class="muted">今天 {{ device.time }}</view>
            </view>
            <view class="arrow" :class="{ open: expanded === device.key }" />
          </button>
          <view v-if="expanded === device.key" class="details">
            <view class="muted">模拟设备 · {{ device.key === 'watch' ? 'W' : 'R' }}-{{ device.version }}</view>
            <view class="row captions">
              <text>指标</text><text>最新读数</text><text>记录时间</text>
            </view>
            <view v-for="item in device.readings" :key="item.key" class="row">
              <text>{{ item.label }}</text><text class="value">{{ item.formatted }}</text><text class="muted">{{ item.time }}</text>
            </view>
            <view v-if="device.key === 'ring'" class="baseline">皮温变化表示相对个人基线的温差。</view>
          </view>
        </view>

        <view id="section-sharing" class="card sharing">
          <view class="heading"><uni-icons type="auth" size="26" color="#009a77" />家庭数据共享</view>
          <view>{{ own ? '当前设备数据仅本人可见' : store.owner + '已授权你查看' }}</view>
          <view class="muted">{{ devices.length }} 台设备 · {{ metricKeys.length }} 项健康数据</view>
          <button class="permissions" :aria-expanded="expanded === 'sharing'" @click="toggle('sharing')">
            {{ expanded === 'sharing' ? '收起授权范围' : '查看授权范围' }}
            <view class="arrow" :class="{ open: expanded === 'sharing' }" />
          </button>
          <view v-if="expanded === 'sharing'" class="explanation">
            <view v-for="device in devices" :key="device.key" class="scope">
              <view class="scope-title">{{ device.name }} · {{ device.readings.length }} 项</view>
              <view>{{ device.scope }}</view>
            </view>
            {{ own ? '尚未向家人共享这些设备的读数。' : '可查看上述指标及历史趋势。共享范围由' + store.owner + '管理，你无法修改授权。' }}
            当前为模拟授权，不会传输数据。
          </view>
        </view>
      </view>
    </scroll-view>
    <view class="footer">
      <button class="pair" @click="pairDevice">＋ 添加设备</button>
      <view class="note">设备与同步状态仅供演示</view>
    </view>
  </PageShell>
</template>

<style scoped lang="scss">
.list { flex: 1; min-height: 0; height: 0; }
.body { padding: 25rpx 30rpx; }
.card {
  border-radius: 32rpx;
  background: white;
  box-shadow: 0 6rpx 22rpx #14453f0f, 0 2rpx 5rpx #174f4806;
  & + & { margin-top: 26rpx; }
}
.device {
  display: flex;
  align-items: center;
  width: 100%;
  text-align: left;
  padding: 29rpx 35rpx 29rpx 24rpx;
}
.product { width: 246rpx; height: 273rpx; margin-right: 29rpx; }
.info { flex: 1; font-size: 29rpx; line-height: 1.9; }
.heading { display: flex; align-items: center; gap: 12rpx; font-size: 37rpx; font-weight: 680; line-height: 1.45; margin-bottom: 8rpx; }
.badge { color: #00826d; padding: 3rpx 11rpx; font-size: 22rpx; border-radius: 10rpx; background: #e1f9ef; }
.status { display: flex; align-items: center; font-size: 28rpx; font-weight: 550; color: #009951; }
.dot { width: 18rpx; height: 18rpx; border-radius: 50%; background: #0bb454; margin-right: 10rpx; }
.battery {
  position: relative;
  width: 47rpx;
  height: 23rpx;
  padding: 3rpx;
  border: 2rpx solid #0bb454;
  margin: 0 14rpx 0 36rpx;
  border-radius: 5rpx;
  view { height: 100%; background: #0bb454; border-radius: 2rpx; }
  &::after { content: ''; position: absolute; height: 10rpx; width: 4rpx; left: 105%; top: 22%; background: #0bb454; }
  & + text { color: #19231f; }
}
.arrow {
  width: 18rpx;
  height: 18rpx;
  border: solid #67777e;
  border-width: 3rpx 3rpx 0 0;
  transform: rotate(45deg);
  &.open { transform: rotate(135deg); }
}
.muted { color: #5d6c72; font-size: 28rpx; }
.details, .permissions { border-top: 1px solid #e1e9e9; }
.details { padding: 22rpx 0 30rpx; margin: 0 34rpx; }
.row, .permissions { display: flex; justify-content: space-between; align-items: center; }
.row {
  min-height: 70rpx;
  font-size: 28rpx;
  font-variant-numeric: tabular-nums;
  text:first-child { width: 40%; }
  text:nth-child(2) { flex: 1; }
  text:last-child { width: 22%; text-align: right; }
  & + & { border-top: 1px solid #edf2f2; }
}
.captions { color: #617577; font-size: 25rpx; }
.value { font-weight: 630; }
.baseline { margin-top: 12rpx; font-size: 25rpx; color: #5d6c72; }
.sharing {
  padding: 28rpx 34rpx 0;
  line-height: 1.7;
  .heading { font-size: 34rpx; }
}
.permissions { margin-top: 22rpx; height: 94rpx; font-weight: 550; }
.explanation { padding: 0 0 26rpx; font-size: 27rpx; color: #54696e; }
.scope { margin-bottom: 20rpx; }
.scope-title { color: #17312e; font-weight: 600; }
.footer { padding: 18rpx 38rpx calc(16rpx + var(--safe-bottom, 0px)); }
.pair {
  color: #008875;
  border: 3rpx solid #008e7c;
  border-radius: 32rpx;
  height: 98rpx;
  line-height: 92rpx;
  font-size: 35rpx;
  font-weight: 650;
}
.note { font-size: 23rpx; margin-top: 14rpx; text-align: center; color: #647a7b; }
</style>
