<script setup lang="ts">
import { useHealthStore } from '@/stores/health'
import type { Page } from '@/utils/navigation'
import { returnHome } from '@/utils/navigation'

const props = defineProps<{ mode: Page; title: string; customBack?: boolean; actionLabel?: string }>()
const emit = defineEmits<{ back: []; notifications: []; action: []; history: []; create: [] }>()
const store = useHealthStore()
let topInset = ''
// #ifdef MP-WEIXIN
const capsule = uni.getMenuButtonBoundingClientRect()
const status = uni.getWindowInfo().statusBarHeight || 0
topInset = 'padding-top:' + status + 'px;--nav-height:' + (capsule.height + 2 * (capsule.top - status)) + 'px'
// #endif

function back() {
  if (props.customBack) emit('back')
  else if (getCurrentPages().length > 1) uni.navigateBack()
  else returnHome()
}
</script>

<template>
  <view class="screen" :class="'mode-' + mode" :style="topInset">
    <view class="nav">
      <template v-if="mode === 'home'">
        <image class="brand" src="/static/art/logo.png" mode="aspectFit" />
        <view class="wordmark">
          <view class="brand-name">{{ title }}<text class="service">慢病预测</text></view>
          <view class="tagline">时刻守护您的健康</view>
        </view>
        <button class="bell" aria-label="健康消息" @click="emit('notifications')">
          <image src="/static/icons/bell.svg" />
          <view v-if="store.unread" class="dot" />
        </button>
      </template>
      <template v-else-if="mode === 'chat'">
        <button class="history-button" aria-label="历史对话" @click="emit('history')">
          <view class="menu-lines" />
        </button>
        <text class="title">{{ title }}</text>
        <button class="new-chat" aria-label="新建对话" @click="emit('create')">
          <image src="/static/icons/compose.svg" />
        </button>
      </template>
      <template v-else>
        <button class="back" aria-label="返回" @click="back"><view class="arrow" /></button>
        <text class="title">{{ title }}</text>
        <!-- #ifdef H5 -->
        <view v-if="mode !== 'archive' && mode !== 'personal' && mode !== 'record'" class="right">
          <button v-if="actionLabel" class="action" @click="emit('action')">{{ actionLabel }}</button>
          <button v-else class="go-home" aria-label="回到首页" @click="returnHome">
            <image src="/static/icons/home-line.svg" />
          </button>
        </view>
        <!-- #endif -->
      </template>
    </view>
    <view class="content"><slot /></view>
  </view>
</template>

<style scoped lang="scss">
.screen {
  --safe-bottom: env(safe-area-inset-bottom, 0px);
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  padding-top: env(safe-area-inset-top, 0px);
  overflow: hidden;
  background: linear-gradient(167deg, #dffaf3, #f6fbfa 22%, #eff8f6);
  color: #101719;
  /* #ifdef H5 */
  height: 100dvh;
  margin: 0 auto;
  box-shadow: 0 0 56px rgba(21, 74, 80, .1);
  @media (min-width: 481px) { max-width: 390px; }
  /* #endif */
}
.screen.mode-home {
  color: #101313;
  background:
    radial-gradient(ellipse 82% 37% at 70% -13%, #c6f5ec, transparent),
    linear-gradient(170deg, #e9fdf9 0%, #f1fbf9 55%, #f5fbfa 100%);
}
.screen.mode-metrics {
  background: linear-gradient(164deg, #dcfaf3, #effbf9 42%, #dff9f4);
}
.screen.mode-twin {
  color: #102626;
  background: radial-gradient(ellipse 62% 65% at 48% 58%, #ffffffc9, transparent),
    linear-gradient(161deg, #e4fbf7, #c6f5ed 72%, #9ee5db);
}
.screen.mode-twin .nav { height: var(--nav-height, 90rpx); }
.nav {
  position: relative;
  height: var(--nav-height, 100rpx);
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 32rpx;
}
.mode-home .nav { justify-content: flex-start; padding: 0 40rpx; height: var(--nav-height, 122rpx); }
.brand { width: 73rpx; height: 64rpx; margin-right: 16rpx; }
.wordmark { line-height: 1.15; white-space: nowrap; }
.brand-name { display: flex; align-items: center; font-size: 44rpx; font-weight: 750; }
.service { margin-left: 20rpx; padding-left: 20rpx; border-left: 3rpx solid #195047; font-size: 35rpx; color: #006957; line-height: 1; font-weight: 650; }
.tagline { margin-top: 5rpx; font-size: 26rpx; color: #465953; font-weight: 550; letter-spacing: 1rpx; }
/* #ifdef MP-WEIXIN */
.mode-home .nav { padding: 0 15rpx; }
.brand { width: 51rpx; margin-right: 9rpx; }
.brand-name { font-size: 36rpx; }
.service { font-size: 28rpx; padding-left: 10rpx; margin-left: 10rpx; }
.tagline { font-size: 22rpx; }
/* #endif */
.bell, .go-home, .back {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
}
.bell {
  position: relative;
  margin-left: auto;
  margin-right: -18rpx;
  /* #ifdef MP-WEIXIN */
  margin-right: 92px;
  /* #endif */
  image { width: 50rpx; height: 50rpx; }
}
.dot { position: absolute; top: 18rpx; right: 14rpx; width: 17rpx; height: 17rpx; border-radius: 50%; background: #ff4345; }
.title { font-size: 36rpx; line-height: 1.35; font-weight: 680; }
.mode-report .nav { background: white; }
.back { position: absolute; left: 8rpx; top: 50%; transform: translateY(-50%); }
.arrow { width: 25rpx; height: 25rpx; border: solid #152322; border-width: 0 0 4rpx 4rpx; transform: rotate(45deg); }
.screen.mode-chat {
  background: radial-gradient(ellipse 100% 54% at 80% 20%, #d0fbef, transparent),
    linear-gradient(155deg, #e0fdf7, #effcf9 70%, #d9fbf3);
}
.mode-chat .nav { height: var(--nav-height, 94rpx); }
.mode-chat .title { font-size: 40rpx; font-weight: 700; }
.history-button, .new-chat {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 88rpx;
  height: 88rpx;
  position: absolute;
}
.history-button { left: 20rpx; }
.new-chat { right: 20rpx; }
.new-chat image { width: 48rpx; height: 48rpx; }
.menu-lines { width: 44rpx; height: 4rpx; background: currentColor; border-radius: 6rpx; box-shadow: 0 -14rpx currentColor, 0 14rpx currentColor; }
/* #ifdef MP-WEIXIN */
.new-chat { left: 102rpx; right: auto; }
/* #endif */
.content { min-height: 0; flex: 1; display: flex; flex-direction: column; overflow: hidden; }
/* #ifdef H5 */
.right { position: absolute; right: 12rpx; display: flex; align-items: center; }
.action { color: #007963; font-size: 30rpx; font-weight: 620; line-height: 88rpx; padding: 0 20rpx; }
.go-home image { width: 42rpx; height: 42rpx; }
/* #endif */
</style>
