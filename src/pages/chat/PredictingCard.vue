<script setup lang="ts">
import { computed } from 'vue'
import { useHealthStore } from '@/stores/health'

const props = defineProps<{ stage: number }>()
const store = useHealthStore()
const who = computed(() => store.member.id === 'self' ? '您' : store.member.label)
const steps = computed(() => [
  '整理健康资料',
  ['自研模型分析', '自研模型分析中', '自研模型分析完成'][props.stage],
  '生成预测报告',
])
</script>

<template>
  <view class="predicting">
    <view class="outgoing"><view class="bubble sent">确认并开始预测</view></view>
    <view class="incoming">
      <image class="avatar" src="/static/art/assistant.png" mode="aspectFit" />
      <view class="bubble">收到，正在为{{ who }}生成报告。</view>
    </view>
    <view class="card">
      <view class="scene" aria-hidden="true">
        <view class="halo" />
        <view class="orbit" />
        <view class="spark first" />
        <view class="spark second" />
        <view class="spark third" />
        <view class="figure">
          <image class="assistant" src="/static/art/assistant.png" mode="aspectFit" />
          <image class="sheet" src="/static/icons/prediction-sheet.svg" mode="aspectFit" />
        </view>
      </view>
      <view class="heading">正在预测慢病风险</view>
      <view class="subtitle">{{ store.member.label }} · 未来 3 年 · 模拟演示</view>
      <view class="steps" aria-live="polite">
        <view
          v-for="(name, i) in steps" :key="i" class="step"
          :class="{ done: i < stage, current: i === stage }"
        >
          <view class="status" />
          <text>{{ name }}</text>
        </view>
      </view>
      <view class="note">可在历史对话中查看进度</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.predicting { padding: 12rpx 24rpx; color: #101719; }
.outgoing, .incoming { display: flex; align-items: flex-start; margin-bottom: 24rpx; }
.outgoing { justify-content: flex-end; }
.avatar { width: 76rpx; height: 76rpx; flex: none; margin-right: 18rpx; }
.bubble, .card {
  background: #fff;
  border-radius: 28rpx;
  box-shadow: 0 6rpx 20rpx rgba(27, 112, 97, .1);
}
.bubble {
  padding: 16rpx 27rpx;
  font-size: 32rpx;
  line-height: 44rpx;
  overflow-wrap: anywhere;
  &.sent { background: #bff9e3; font-weight: 550; box-shadow: none; }
}
.card { padding: 12rpx 34rpx 0; text-align: center; }
.scene { width: 466rpx; height: 306rpx; position: relative; margin: 0 auto; }
.halo, .orbit {
  position: absolute;
  width: 95%;
  height: 86%;
  left: 2%;
  top: 9%;
  border: 2rpx solid #fff;
  border-radius: 50%;
  background: linear-gradient(160deg, #eafff895 22%, #9af8d979 82%, #e1fff45e);
  box-shadow: inset 0 0 48rpx #bdfce7ba, 0 0 36rpx #c9ffeb82;
  transform: rotate(10deg);
}
.orbit {
  top: 26%;
  height: 66%;
  transform: rotate(-11deg);
  animation: orbit 4s ease-in-out infinite alternate;
}
.figure {
  position: absolute;
  inset: 0;
  animation: float 2.6s ease-in-out infinite alternate;
}
.assistant { position: absolute; left: 21%; top: 2%; width: 63%; height: 94%; }
.sheet {
  position: absolute;
  left: 24%;
  bottom: 5%;
  width: 27%;
  height: 47%;
  transform: rotate(8deg);
  filter: drop-shadow(1rpx 6rpx 8rpx #37816f42);
}
.spark {
  position: absolute;
  width: 36rpx;
  height: 42rpx;
  clip-path: polygon(50% 0, 63% 37%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0 50%, 37% 37%);
  background: radial-gradient(#fff5aa, #ffcc20 55%);
  animation: glint 1.6s ease-in-out infinite alternate;
  &.first { top: 16%; left: 21%; }
  &.second { top: 37%; right: 15%; animation-delay: -.45s; }
  &.third { top: 49%; left: 12%; width: 24rpx; height: 28rpx; animation-delay: -.8s; }
}
.heading { font-size: 49rpx; font-weight: 700; line-height: 70rpx; }
.subtitle { font-size: 30rpx; color: #586674; line-height: 46rpx; }
.steps { width: 392rpx; margin: 7rpx auto 0; }
.step {
  display: flex;
  position: relative;
  align-items: center;
  height: 96rpx;
  font-size: 34rpx;
  color: #687480;
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    width: 3rpx;
    height: 42rpx;
    left: 25rpx;
    top: calc(50% + 27rpx);
    background: #d3dae1;
  }
  &.done, &.current { color: #101719; font-weight: 650; }
  &.done::after { background: linear-gradient(#009674, #b9f2e2); }
}
.status {
  width: 42rpx;
  height: 42rpx;
  margin: 0 40rpx 0 5rpx;
  border-radius: 50%;
  border: 4rpx solid #87939e;
}
.done .status {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52rpx;
  height: 52rpx;
  margin: 0 35rpx 0 0;
  border: 0;
  background: #009877;
  &::after {
    content: '';
    width: 21rpx;
    height: 11rpx;
    margin-top: -6rpx;
    border: solid #fff;
    border-width: 0 0 5rpx 5rpx;
    transform: rotate(-45deg);
  }
}
.current .status {
  width: 46rpx;
  height: 46rpx;
  margin: 0 38rpx 0 3rpx;
  border: 5rpx solid #00a783;
  border-left-color: #bef3e5;
  animation: spin .95s linear infinite;
}
.note { border-top: 1px solid #e0e8ec; padding: 12rpx 0 16rpx; color: #64717c; font-size: 27rpx; }
@keyframes float { from { transform: translateY(-4rpx); } to { transform: translateY(7rpx); } }
@keyframes orbit { to { transform: rotate(-4deg) scale(.95); } }
@keyframes glint { to { opacity: .5; transform: scale(.6); } }
@keyframes spin { to { transform: rotate(360deg); } }
@media (max-height: 710px) {
  .scene { width: 352rpx; height: 230rpx; }
  .step { height: 82rpx; }
  .step:not(:last-child)::after { height: 28rpx; }
}
</style>
