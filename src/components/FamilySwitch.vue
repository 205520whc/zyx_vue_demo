<script setup lang="ts">
import { useHealthStore } from '@/stores/health'

defineProps<{ compact?: boolean }>()
const store = useHealthStore()
</script>

<template>
  <view class="family-switch" :class="{ compact }">
    <button v-for="member in store.members" :key="member.id" class="person"
      :class="{ selected: member.id === store.member.id, long: member.label.length > 2 }"
      :aria-pressed="member.id === store.member.id" @click="store.selectMember(member.id)">
      <image class="avatar" :src="'/static/art/' + member.id + '.png'" mode="aspectFit" />
      <text>{{ member.label }}</text>
    </button>
  </view>
</template>

<style scoped lang="scss">
.family-switch {
  flex: none; display: flex; justify-content: space-between; padding: 3rpx 24rpx 9rpx;
}
.person {
  width: 32.3%; height: 98rpx; padding: 0 6rpx;
  display: flex; gap: 15rpx; align-items: center; justify-content: center;
  color: #101716; font-size: 35rpx; line-height: 1.2; font-weight: 640;
  border-radius: 56rpx; border: 4rpx solid transparent;
  &.selected { border-color: #009f82; background: #ffffffdf; }
  text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
}
.avatar { flex: none; width: 78rpx; height: 78rpx; border-radius: 50%; }
.compact {
  padding: 0;
  .person { font-size: 31rpx; gap: 11rpx; height: 90rpx; }
  .avatar { width: 68rpx; height: 68rpx; }
}
.person.long { gap: 5rpx; font-size: 26rpx; }
.long .avatar { width: 62rpx; height: 62rpx; }
.compact .person.long { font-size: 23rpx; }
.compact .long .avatar { width: 49rpx; height: 49rpx; }
</style>
