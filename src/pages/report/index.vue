<script setup lang="ts">
import { computed, ref } from 'vue'
import PageShell from '@/components/PageShell.vue'
import { useHealthStore } from '@/stores/health'
import { originalFor } from '@/stores/archive'
import ReportPaper from './ReportPaper.vue'

const store = useHealthStore()
const expanded = ref(false)
const selected = ref('')

// These are demo flags from each sample report, not diagnostic cutoffs.
const readings = computed(() => {
  const member = store.member
  const sample = originalFor(member.id)!
  const mother = member.id === 'mom'
  const parent = member.id !== 'self'
  return [
    { label: '空腹血糖 (FPG)', value: sample.glucose, unit: 'mmol/L', flagged: mother },
    { label: '甘油三酯 (TG)', value: sample.tg, unit: 'mmol/L', flagged: true },
    { label: '糖化血红蛋白', value: sample.a1c + '%', unit: '', flagged: mother },
    { label: '血压', value: sample.pressure, unit: 'mmHg', flagged: mother },
    { label: '低密度脂蛋白胆固醇', value: member.ldl, unit: 'mmol/L', flagged: parent },
  ]
})

const flagCount = computed(() => readings.value.filter(item => item.flagged).length)

function showReading(label: string) {
  selected.value = label
  expanded.value = true
}

function toggleDetails() {
  selected.value = ''
  expanded.value = !expanded.value
}

function openRisk() {
  expanded.value = false
  uni.navigateTo({ url: '/pages/risk/index' })
}
</script>

<template>
  <PageShell title="报告解析档案" mode="report">
    <view class="report-scroll">
      <view class="report">
        <view class="scanner">
          <view class="frame">
            <ReportPaper :name="store.member.name" :age="store.member.age" :readings="readings" />
            <view class="sight tl" />
            <view class="sight tr" />
            <view class="sight bl" />
            <view class="sight br" />
            <view class="crosshair" />

            <view class="markers">
              <view
                v-for="reading in readings.slice(0, 4)"
                :key="reading.label"
                class="marker-row"
              >
                <button class="marker" hover-class="pressed" @click="showReading(reading.label)">
                  <view class="pin" />
                  <view>{{ reading.label }}</view>
                  <view class="result" :class="{ high: reading.flagged }">
                    <text class="value">{{ reading.value }}</text>
                    <text v-if="reading.unit" class="unit">{{ reading.unit }}</text>
                    <text v-if="reading.flagged" class="arrow">↑</text>
                  </view>
                </button>
              </view>
            </view>
          </view>
        </view>

        <view v-if="expanded" class="scrim" @click="toggleDetails" />
        <view class="summary">
          <button
            class="summary-toggle"
            hover-class="pressed"
            :aria-expanded="expanded"
            :aria-label="expanded ? '收起重点指标' : '查看重点指标'"
            @click="toggleDetails"
          >
            <view class="grip" />
            <view class="heading">
              <text>🎉 AI 成功提取</text><text class="count">42</text><text>项健康指标</text>
            </view>
            <view class="badge"><view class="check" />模拟报告 · {{ expanded ? '收起' : '查看' }}重点指标</view>
          </button>

          <view v-if="expanded" class="readings">
            <view class="readings-head">
              <text>重点指标</text>
              <button class="collapse" hover-class="pressed" @click="toggleDetails">收起</button>
            </view>
            <view
              v-for="reading in readings"
              :key="reading.label"
              class="reading"
              :class="{ selected: reading.label === selected }"
            >
              <text>{{ reading.label }}</text>
              <text :class="{ high: reading.flagged }">
                {{ reading.value }} {{ reading.unit }} {{ reading.flagged ? '↑' : '' }}
              </text>
            </view>
          </view>

          <button class="notice" hover-class="pressed" @click="toggleDetails">
            <image class="warning" src="/static/icons/warning.svg" mode="aspectFit" />
            <view>
              示例中有 <text class="high">{{ flagCount }} 项标记异常</text>，涉及{{ store.member.concern }}
            </view>
          </button>
          <button class="open-risk" hover-class="pressed" @click="openRisk">
            查看多病种风险预测报告<view class="next" />
          </button>
        </view>
      </view>
    </view>
  </PageShell>
</template>

<style scoped lang="scss">
$sheet-height: 480rpx;
$teal: #008b78;

.report-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.report {
  position: relative;
  height: 100%;
  min-height: calc(1160rpx + var(--safe-bottom, 0px));
  background: radial-gradient(ellipse at 46% 30%, #a4aeb4, #818b91 72%, #717e86);
  color: #151a1d;
}

.report button { display: flex; }
.pressed { opacity: .8; }

.scanner {
  position: absolute;
  inset: 0 0 calc(#{$sheet-height} + var(--safe-bottom, 0px));
  display: flex;
  align-items: center;
  justify-content: center;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 3rpx;
    transform: translateX(-50%);
    background: linear-gradient(transparent, #55bdb7aa 18%, #55bdb7aa 82%, transparent);
    pointer-events: none;
  }
}

.frame {
  position: relative;
  width: 87%;
  height: 86%;
  max-height: 930rpx;
  background: rgba(255, 255, 255, .27);
  border-radius: 38rpx;
}

.sight {
  position: absolute;
  width: 88rpx;
  height: 88rpx;
  border: solid #93ded7;
  border-width: 9rpx 0 0 9rpx;
  box-sizing: border-box;
  border-radius: 38rpx 0 0 0;
  &.tl { top: 0; left: 0; }
  &.tr { top: 0; right: 0; transform: rotate(90deg); }
  &.br { bottom: 0; right: 0; transform: rotate(180deg); }
  &.bl { bottom: 0; left: 0; transform: rotate(270deg); }
}

.crosshair {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 3rpx;
  background: #5bc5bfba;
  animation: scan 1.3s ease-in-out both;
}

@keyframes scan {
  0% { top: 5%; box-shadow: 0 0 24rpx 4rpx #5bc5bf; }
  62% { top: 95%; box-shadow: 0 0 24rpx 4rpx #5bc5bf; }
  100% { top: 50%; box-shadow: none; }
}

.markers {
  position: absolute;
  z-index: 1;
  inset: 0;
  display: flex;
  flex-direction: column;
  &::after { content: ''; flex-grow: 44; }
}

// Distribute the free space rather than scaling text down on shorter screens.
.marker-row {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  flex-grow: 90;
  padding-top: 10rpx;
  margin-left: 57%;

  &:nth-child(2) { flex-grow: 16; margin-left: 60%; }
  &:nth-child(3) { flex-grow: 10; margin-left: 60%; }
  &:nth-child(4) { flex-grow: 44; }
}

.report .marker {
  position: relative;
  flex-direction: column;
  align-items: flex-start;
  overflow: visible;
  white-space: nowrap;
  padding: 11rpx 17rpx;
  background: #fff;
  border: 2rpx solid #7bb6b7;
  border-radius: 15rpx;
  box-shadow: 0 5rpx 15rpx #224f5433;
  font-weight: 500;
  font-size: 26rpx;
  line-height: 35rpx;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: -8rpx;
    width: 13rpx;
    height: 13rpx;
    border-left: 2rpx solid #7bb6b7;
    border-bottom: 2rpx solid #7bb6b7;
    background: #fff;
    transform: translateY(-50%) rotate(45deg);
  }
}

.pin {
  position: absolute;
  top: 50%;
  left: -36rpx;
  transform: translate(-50%, -50%);
  width: 32rpx;
  height: 32rpx;
  border: 3rpx solid #348f8f;
  box-sizing: border-box;
  border-radius: 100%;
  background: #389695;
  box-shadow: inset 0 0 0 4rpx #b9e5dd, 0 0 10rpx #44a49a66;
}

.result {
  display: flex;
  align-items: baseline;
  line-height: 43rpx;
  color: $teal;
  font-size: 28rpx;
}

.high { color: #b93829; }
.value { font-size: 34rpx; font-weight: 600; }
.unit { margin-left: 7rpx; font-weight: 400; }
.arrow { margin-left: 6rpx; font-weight: 600; }

.scrim {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: #11252c60;
}

.summary {
  position: absolute;
  z-index: 3;
  bottom: 0;
  width: 100%;
  max-height: 100%;
  overflow-y: auto;
  padding: 0 32rpx calc(32rpx + var(--safe-bottom, 0px));
  box-sizing: border-box;
  border-radius: 36rpx 36rpx 0 0;
  background: #fff;
  box-shadow: 0 -10rpx 30rpx #1d33371a;
}

.report .summary-toggle {
  width: 100%;
  flex-direction: column;
  align-items: center;
  padding-top: 16rpx;
}

.grip {
  width: 82rpx;
  height: 10rpx;
  border-radius: 12rpx;
  background: #dbe0e3;
  margin-bottom: 38rpx;
}

.heading {
  display: flex;
  align-items: baseline;
  font-size: 39rpx;
  line-height: 60rpx;
  font-weight: 650;
}

.count { margin: 0 12rpx; color: $teal; font-size: 42rpx; }

.badge {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
  padding: 0 18rpx;
  border-radius: 24rpx;
  background: #e8f3ef;
  color: #226352;
  font-size: 25rpx;
  line-height: 46rpx;
}

.check {
  width: 26rpx;
  height: 26rpx;
  border-radius: 50%;
  margin-right: 10rpx;
  background: #529e7c;
  &::before {
    content: '';
    display: block;
    margin: 6rpx auto;
    width: 12rpx;
    height: 7rpx;
    border: solid #fff;
    border-width: 0 0 2rpx 2rpx;
    transform: rotate(-45deg);
  }
}

.readings { margin-top: 20rpx; }
.reading, .readings-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16rpx;
  font-size: 28rpx;
  line-height: 76rpx;
}

.readings-head { font-size: 31rpx; font-weight: 600; }
.report .collapse { font-size: 27rpx; color: $teal; padding-left: 20rpx; }
.reading { border-top: 1px solid #eef1f3; }
.selected { background: #eaf8f6; }

.report .notice {
  width: 100%;
  min-height: 122rpx;
  align-items: center;
  margin-top: 32rpx;
  padding: 19rpx 22rpx;
  box-sizing: border-box;
  border: 2rpx solid #f6ce86;
  border-radius: 18rpx;
  background: linear-gradient(100deg, #fff7e6, #fffbef);
  font-size: 28rpx;
  line-height: 40rpx;
  text-align: left;
}

.warning {
  flex-shrink: 0;
  margin: 3rpx 16rpx 0 0;
  width: 36rpx;
  height: 36rpx;
}

.report .open-risk {
  align-items: center;
  justify-content: center;
  margin-top: 32rpx;
  width: 100%;
  height: 82rpx;
  border-radius: 17rpx;
  color: #fff;
  background: linear-gradient(105deg, #00a286, #009684, #008473);
  box-shadow: 0 8rpx 19rpx #287d7740;
  font-size: 32rpx;
  font-weight: 600;
}

.next {
  width: 16rpx;
  height: 16rpx;
  border: solid #fff;
  border-width: 3rpx 3rpx 0 0;
  margin-left: 10rpx;
  transform: rotate(45deg);
}

</style>
