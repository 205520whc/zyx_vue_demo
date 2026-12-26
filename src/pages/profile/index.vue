<script setup lang="ts">
import PageShell from '@/components/PageShell.vue'
import BottomTabs from '@/components/BottomTabs.vue'
import { useHealthStore } from '@/stores/health'
import { openConversation, openPage, openRiskHistory } from '@/utils/navigation'
import { useAgentStore } from '@/stores/agent'

const store = useHealthStore()
const agent = useAgentStore()
const links = [
  { page: 'archive', title: '管理健康档案', icon: 'list' },
  { page: 'risk', title: '风险评估报告', icon: 'bars' },
  { page: 'devices', title: '设备与家庭共享', icon: 'link' },
  { page: 'chat', title: '今日健康任务', icon: 'checkbox' },
] as const

function go(page: typeof links[number]['page']) {
  if (page === 'risk') return openRiskHistory()
  if (page === 'chat') return openConversation('tasks')
  openPage(page)
}

function reset() {
  uni.showModal({
    title: '重置家庭演示档案',
    content: '所有家人的个人信息、历年报告和打卡进度将恢复为示例值，并清除新增的对话、问答进度和预测报告。',
    confirmColor: '#008e7c',
    confirmText: '重置',
    success: ({ confirm }) => {
      if (confirm) {
        store.reset()
        agent.reset()
        openPage('home')
      }
    },
  })
}
</script>

<template>
  <PageShell mode="profile" title="我的家庭">
    <scroll-view class="list" scroll-y :show-scrollbar="false">
      <view class="body">
        <view class="heading">选择家庭成员</view>
        <view class="card">
          <button v-for="m in store.members" :key="m.id" class="line" :aria-pressed="m.id === store.member.id" @click="store.selectMember(m.id)">
            <image class="avatar" :src="'/static/art/' + m.id + '.png'" />
            <view class="text">
              <view class="label">{{ m.label }} · {{ m.name }}</view>
              <text class="small">{{ m.age }} 岁 · {{ m.reportCount }} 份体检报告</text>
            </view>
            <view v-if="m.id === store.member.id" class="check"><uni-icons type="checkbox-filled" size="23" color="#00957f" />当前成员</view>
          </button>
        </view>
        <view class="heading">{{ store.owner }}的健康档案</view>
        <view class="card">
          <button v-for="link in links" :key="link.page" class="line" @click="go(link.page)">
            <uni-icons :type="link.icon" size="22" color="#008e7c" />
            <text class="text">{{ link.title }}</text>
            <text v-if="link.page === 'devices'" class="small">2 台模拟设备</text>
            <text v-if="link.page === 'archive'" class="small">{{ store.member.reportCount }} 份报告</text>
            <text v-if="link.page === 'risk'" class="small">{{ agent.reports.length }} 份报告</text>
            <uni-icons type="right" color="#8c9d9b" size="17" />
          </button>
        </view>
        <view class="small note">档案、对话和预测报告仅保存在本机。请使用虚构信息演示。</view>
        <button class="reset" @click="reset">重置家庭演示档案</button>
      </view>
    </scroll-view>
    <BottomTabs current="profile" />
  </PageShell>
</template>

<style scoped lang="scss">
.list { flex: 1; height: 0; min-height: 0; }
.body { padding: 14rpx 30rpx 24rpx; }
.heading { font-size: 33rpx; font-weight: 650; margin: 0 10rpx 20rpx; }
.card { background: white; border-radius: 32rpx; padding: 0 30rpx; margin-bottom: 32rpx; box-shadow: 0 8rpx 22rpx #1f544d0e; }
.line {
  display: flex; width: 100%; align-items: center; padding: 24rpx 0; gap: 14rpx;
  font-size: 31rpx; text-align: left;
  & + & { border-top: 1px solid #edf1f0; }
}
.avatar { width: 83rpx; height: 83rpx; margin-right: 10rpx; border-radius: 50%; }
.text { flex: 1; }
.label { font-size: 32rpx; font-weight: 610; }
.small { font-size: 26rpx; color: #697c7c; }
.check { display: flex; gap: 6rpx; align-items: center; font-size: 25rpx; color: #008773; }
.note { text-align: center; }
.reset { color: #008773; line-height: 88rpx; font-size: 28rpx; }
</style>
