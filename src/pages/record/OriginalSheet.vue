<script setup lang="ts">
import { ref } from 'vue'
import type { HealthReport } from '@/stores/archive'
import { measurements } from './measurements'

defineProps<{ report: HealthReport; editing: boolean }>()
defineEmits<{ close: [] }>()
const zoom = ref(100)
</script>

<template>
  <view class="preview-root">
    <scroll-view class="viewer" scroll-x scroll-y>
      <view class="sheet-wrap" :style="{ width: zoom + '%', fontSize: zoom + '%' }">
        <view class="sheet">
          <view class="sheet-top">
            <text>正亦歆 · 健康档案</text>
            <view class="barcode" />
          </view>
          <view class="heading">健康体检报告单</view>
          <view class="sheet-info">
            <text>编号　TJ{{ report.date.split('-').join('') }}</text>
            <text>体检日期　{{ report.date }}</text>
          </view>
          <view class="table">
            <view class="row header"><text>体检项目</text><text>结果</text><text>单位</text></view>
            <view v-for="item in measurements" :key="item.key" class="row">
              <text>{{ item.label }}</text>
              <text>{{ report[item.key] }}</text>
              <text>{{ item.unit }}</text>
            </view>
          </view>
          <view class="sheet-foot">
            <view>原始报告 · 仅供演示</view>
            <view class="stamp">模拟样本</view>
          </view>
          <view class="page-number">第 1 页 / 共 1 页</view>
        </view>
      </view>
    </scroll-view>
    <view class="controls">
      <button class="zoom-out" aria-label="缩小" :disabled="zoom <= 100" @click="zoom -= 25">−</button>
      <button class="scale" aria-label="恢复原始大小" @click="zoom = 100">{{ zoom }}%</button>
      <button class="zoom-in" aria-label="放大" :disabled="zoom >= 200" @click="zoom += 25">＋</button>
      <button class="close-preview" @click="$emit('close')">{{ editing ? '返回编辑' : '返回详情' }}</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.preview-root { display: flex; flex-direction: column; height: 100%; min-height: 0; }
.viewer {
  flex: 1;
  min-height: 0;
  height: 0;
  font-size: 27rpx;
  background: #dae7e6;
}
.sheet-wrap { padding: 36rpx 24rpx; }
.sheet {
  padding: 1.6em 1.4em;
  font-variant-numeric: tabular-nums;
  color: #243a43;
  background: #fff;
  box-shadow: 0 5rpx 28rpx #22404220;
}
.sheet-top, .sheet-info, .sheet-foot, .row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.sheet-top { color: #597981; font-size: .92em; }
.barcode {
  width: 6.5em;
  height: 1.65em;
  background: repeating-linear-gradient(90deg, #58707a 0 .14em, transparent .14em .28em, #58707a .28em .35em, transparent .35em .54em);
}
.heading { text-align: center; font-size: 1.56em; font-weight: 700; margin: 1.5em 0; letter-spacing: .12em; }
.sheet-info { margin-bottom: 1em; font-size: .9em; }
.table { border-top: .12em solid #647e87; border-bottom: .12em solid #647e87; }
.row {
  padding: .65em .55em;
  border-bottom: 1px solid #d0dce0;
  text { width: 28%; }
  text:first-child { width: 44%; }
}
.header { font-weight: 600; background: #e5eff3; }
.sheet-foot { margin-top: 1.6em; font-size: .9em; color: #5f777f; }
.stamp {
  padding: .25em .6em;
  border: .18em double #d88179;
  border-radius: .3em;
  color: #ca695e;
  transform: rotate(-10deg);
}
.page-number { margin-top: 4em; font-size: .83em; color: #587781; text-align: center; }
.controls {
  display: flex;
  align-items: center;
  gap: 8rpx;
  background: #fff;
  padding: 24rpx 30rpx calc(24rpx + var(--safe-bottom, 0px));
  button { height: 88rpx; line-height: 88rpx; color: #008471; border-radius: 20rpx; font-weight: 600; }
  button[disabled] { color: #95aaa7; }
  .zoom-out, .zoom-in { width: 88rpx; font-size: 48rpx; background: #edf9f6; }
  .scale { width: 128rpx; font-size: 32rpx; }
  .close-preview { margin-left: auto; width: 270rpx; font-size: 32rpx; background: #008e7c; color: white; }
}
</style>
