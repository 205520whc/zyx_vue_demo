<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useHealthStore } from '@/stores/health'

const store = useHealthStore()
const emit = defineEmits<{ ask: [text: string] }>()
const actions = [
  { label: '慢病预测', icon: 'predict' },
  { label: '报告解读', icon: 'report' },
  { label: '健康咨询', icon: 'consult' },
  { label: '数据分析', icon: 'analysis' },
]

const page = ref(0)
const prompts = computed(() => {
  const who = store.owner
  return [
    ['帮' + who + '预测未来 3 年的慢病风险', '帮我解读' + who + '的体检报告', who + '最近睡得怎么样？'],
    [who + '的静息心率怎么看？', who + '近 7 天的步数趋势如何？', who + '今天有哪些任务？'],
    [who + '的血氧是多少？', who + '最近一次体检的血压是多少？', who + '的风险报告里有什么？'],
  ]
})
watch(() => store.member.id, () => { page.value = 0 })
</script>

<template>
  <view class="welcome">
    <view class="greeting">
      <view class="copy">
        <view class="hello">你好，我是小亦</view>
        <view>{{ store.owner }}的档案里有 {{ store.member.reportCount }} 份体检报告。</view>
        <view>今天想了解什么？</view>
      </view>
      <view class="art" aria-hidden="true">
        <view class="orb joy"><image src="/static/art/heartbeat.png" mode="aspectFit" /></view>
        <view class="orb small" /><view class="orb tiny" />
        <image class="mascot" src="/static/art/assistant.png" mode="aspectFit" />
      </view>
    </view>

    <view class="actions">
      <button v-for="action in actions" :key="action.icon" class="shortcut" @click="emit('ask', action.label)">
        <image :src="'/static/icons/yi-' + action.icon + '.svg'" mode="aspectFit" />
        <text>{{ action.label }}</text>
      </button>
    </view>

    <view class="suggest-title">
      <text>试试这样问</text>
      <button class="swap" @click="page = (page + 1) % prompts.length">
        <uni-icons type="loop" color="#008b72" size="21" />
        换一换
      </button>
    </view>
    <view class="prompt-list">
      <button v-for="prompt in prompts[page]" :key="prompt" class="prompt" @click="emit('ask', prompt)">
        <uni-icons type="chatbubble" color="#008d74" size="20" />
        <text class="prompt-copy">{{ prompt }}</text>
        <view class="arrow" />
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.welcome {
  --space: 0px;
  padding: 0 28rpx 14rpx;
  color: #101514;
  background: radial-gradient(ellipse 58% 22% at 78% 21%, #b3f8e4aa, transparent);
  /* #ifdef H5 */
  @supports (height: 100dvh) {
    --space: clamp(-20rpx, 10dvh - 152rpx - (env(safe-area-inset-top, 0px) + var(--safe-bottom)) / 10, 19rpx);
  }
  /* #endif */
}
.greeting {
  display: flex; align-items: center; position: relative;
  height: calc(318rpx + 3 * var(--space));
}
.copy { margin-left: 14rpx; z-index: 1; max-width: 59%; font-size: 27rpx; color: #405653; line-height: 1.55; }
.hello { color: #0a1514; margin-bottom: 16rpx; font-size: 51rpx; font-weight: 740; line-height: 1.25; }
.art {
  position: absolute; right: 0; top: 0; width: 300rpx; height: 98%;
  &::after {
    content: ''; position: absolute; bottom: -3%; left: 2%; width: 95%; height: 22%;
    background: radial-gradient(ellipse, #168e7b42, transparent 68%);
  }
}
.mascot {
  position: relative; width: 100%; height: 100%; z-index: 1;
  filter: drop-shadow(0 16rpx 15rpx #1b826b33);
}
.orb {
  position: absolute; border-radius: 50%; background: #ffffff45;
  box-shadow: inset 2rpx 2rpx 8rpx white, inset -4rpx -3rpx 10rpx #ffffffaf;
}
.joy {
  left: 6%; top: 6%; width: 61rpx; height: 61rpx; display: flex; align-items: center; justify-content: center;
  image { width: 45rpx; height: 45rpx; transform: rotate(-16deg); }
}
.small { left: -5%; top: 69%; width: 40rpx; height: 40rpx; }
.tiny { right: 1%; top: 14%; width: 30rpx; height: 30rpx; }
.actions { display: flex; flex-wrap: wrap; justify-content: space-between; row-gap: 16rpx; }
.shortcut, .prompt-list { border-radius: 26rpx; background: #fff; box-shadow: 0 9rpx 22rpx #15685614, 0 2rpx 4rpx #15685608; }
.shortcut {
  display: flex; align-items: center; gap: 21rpx; width: 48.8%;
  height: calc(153rpx + var(--space)); padding-left: 30rpx;
  font-size: 36rpx; font-weight: 650;
  image { width: 102rpx; height: 102rpx; filter: drop-shadow(0 6rpx 5rpx #225c6b22); }
}
.suggest-title {
  display: flex; align-items: center; justify-content: space-between; padding: 6rpx 12rpx 0 15rpx;
  height: calc(105rpx + var(--space)); font-weight: 680; font-size: 40rpx;
}
.swap {
  display: flex; align-items: center; gap: 9rpx; height: 80rpx;
  color: #00846d; font-size: 29rpx; font-weight: 560;
}
.prompt-list { padding: 0 24rpx; }
.prompt {
  display: flex; align-items: center; width: 100%; gap: 21rpx; padding: 0 10rpx;
  min-height: calc(94rpx + var(--space)); font-size: 30rpx; font-weight: 480;
  .prompt-copy { flex: 1; min-width: 0; text-align: left; }
  & + & { border-top: 1px solid #dde5e7; }
}
.arrow {
  width: 19rpx; height: 19rpx; margin-right: 8rpx; position: relative;
  border-right: 3rpx solid #6a777e; border-top: 3rpx solid #6a777e;
  &::after { content: ''; position: absolute; height: 3rpx; width: 26rpx; background: #6a777e; right: -1rpx; top: -2rpx; transform-origin: right center; transform: rotate(-45deg); }
}
</style>
