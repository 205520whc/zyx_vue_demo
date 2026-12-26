<script setup lang="ts">
import { openPage } from '@/utils/navigation'

const tabs = [
  { id: 'home', label: '首页', icon: 'home-line', active: 'home' },
  { id: 'twin', label: '数字孪生', icon: 'twin-profiles', active: 'twin-profiles' },
  { id: 'chat', label: '小亦 AI', icon: 'yi-sprout', active: 'yi-sprout' },
  { id: 'profile', label: '我的', icon: 'person', active: 'person-active' },
] as const
type Tab = (typeof tabs)[number]['id']
const props = defineProps<{ current: Tab }>()
const emit = defineEmits<{ reselect: [] }>()
function changeTab(tab: Tab) {
  if (tab === props.current) emit('reselect')
  else if (tab === 'home' || props.current === 'home') openPage(tab)
  else uni.redirectTo({ url: '/pages/' + tab + '/index' })
}
</script>

<template>
  <view class="tabs">
    <button v-for="tab in tabs" :key="tab.id" :class="['tab', { active: current === tab.id, agent: tab.id === 'chat' }]"
      :aria-current="current === tab.id ? 'page' : undefined" @click="changeTab(tab.id)">
      <image mode="aspectFit" :class="{ monochrome: current !== tab.id && (tab.id === 'twin' || tab.id === 'chat') }"
        :src="'/static/icons/' + (current === tab.id ? tab.active : tab.icon) + '.svg'" />
      <text>{{ tab.label }}</text>
    </button>
  </view>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  flex: none;
  align-items: center;
  background: #fff;
  border-top: 1px solid #dce5e7;
  padding: 12rpx 10rpx calc(15rpx + var(--safe-bottom, 0px));
}
.tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  height: 91rpx;
  color: #536069;
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 550;
  image { width: 55rpx; height: 55rpx; }
  .monochrome { filter: grayscale(1); }
  &.agent image { width: 61rpx; height: 57rpx; margin-top: -2rpx; }
  &.active { color: #008775; font-weight: 650; }
}
</style>
