<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useHealthStore } from '@/stores/health'
import FamilySwitch from '@/components/FamilySwitch.vue'

interface HistoryItem {
  id: string
  title: string
  updated: number
  status?: string
}

const props = defineProps<{ items: HistoryItem[]; current: string }>()
const emit = defineEmits<{
  close: []
  create: []
  select: [id: string]
  rename: [id: string, title: string]
  remove: [id: string]
}>()
const store = useHealthStore()
const item = ref<HistoryItem>()
const action = ref<'menu' | 'rename' | 'delete'>('menu')
const title = ref('')
let topInset = ''
// #ifdef MP-WEIXIN
topInset = 'padding-top:' + (uni.getMenuButtonBoundingClientRect().bottom + 4) + 'px'
// #endif

function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
}

const groups = computed(() => {
  const today = calendarDay(new Date())
  const labels = ['今天', '昨天', '过去 7 天', '更早']
  const sections = labels.map(label => ({ label, items: [] as HistoryItem[] }))
  for (const chat of [...props.items].sort((a, b) => b.updated - a.updated)) {
    const days = today - calendarDay(new Date(chat.updated))
    const section = days <= 0 ? 0 : days === 1 ? 1 : days <= 7 ? 2 : 3
    sections[section].items.push(chat)
  }
  return sections.filter(section => section.items.length)
})

function showActions(chat: HistoryItem) {
  title.value = chat.title
  item.value = chat
  action.value = 'menu'
}

function dismiss() {
  if (item.value) item.value = undefined
  else emit('close')
}

function confirm() {
  if (!item.value) return
  if (action.value === 'delete') emit('remove', item.value.id)
  else if (action.value === 'rename' && title.value.trim()) emit('rename', item.value.id, title.value.trim())
  else return
  item.value = undefined
}

watch(() => store.member.id, () => { item.value = undefined })
// #ifdef H5
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') dismiss()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
// #endif
</script>

<template>
  <view class="history-mask" @click="dismiss">
    <view class="drawer" :style="topInset" role="dialog" aria-label="历史对话" @click.stop>
      <view class="heading">
        <text>历史对话</text>
        <button class="close" aria-label="关闭历史对话" @click="emit('close')">
          <uni-icons type="closeempty" size="27" color="#12201f" />
        </button>
      </view>
      <FamilySwitch compact />
      <button class="new" @click="emit('create')">
        <uni-icons type="plusempty" color="#fff" size="22" />新建对话
      </button>
      <scroll-view :key="store.member.id" scroll-y class="history" :show-scrollbar="false">
        <view v-if="!groups.length" class="empty">
          <image src="/static/art/assistant.png" mode="aspectFit" />
          <view class="empty-heading">暂无历史对话</view>
          <view>和小亦聊聊，记录会保存在这里</view>
        </view>
        <view v-for="group in groups" :key="group.label" class="group">
          <view class="when">{{ group.label }}</view>
          <view v-for="chat in group.items" :key="chat.id" class="row" :class="{ selected: chat.id === current }">
            <button class="select" :aria-pressed="current === chat.id" @click="emit('select', chat.id)">
              <uni-icons type="chatbubble" :color="chat.id === current ? '#00896d' : '#495956'" size="21" />
              <text class="title">{{ chat.title }}</text>
              <text v-if="chat.status" class="badge">{{ chat.status }}</text>
            </button>
            <button class="more" :aria-label="chat.title + '，更多操作'" @click="showActions(chat)">
              <uni-icons type="more-filled" size="23" color="#556464" />
            </button>
          </view>
        </view>
      </scroll-view>
      <view class="privacy">
        <uni-icons type="locked" color="#556361" size="19" />
        仅显示{{ store.member.label }}的对话
      </view>
    </view>

    <view v-if="item" class="dialog-mask" @click.stop="dismiss">
      <view class="dialog" role="dialog" aria-label="管理对话" @click.stop>
        <template v-if="action === 'menu'">
          <view class="menu-title">{{ item.title }}</view>
          <button class="option" @click="action = 'rename'">重命名</button>
          <button class="option danger" @click="action = 'delete'">删除对话</button>
          <button class="option" @click="dismiss">取消</button>
        </template>
        <template v-else>
          <view class="dialog-title">{{ action === 'rename' ? '重命名对话' : '删除这条对话？' }}</view>
          <input v-if="action === 'rename'" v-model="title" class="entry" aria-label="对话名称"
            :maxlength="30" :focus="true" :cursor-spacing="100" placeholder="请输入对话名称" confirm-type="done" @confirm="confirm" />
          <view v-else class="warning">删除后无法恢复此对话。已保存的健康档案和预测报告将保留。</view>
          <view class="buttons">
            <button class="cancel" @click="dismiss">取消</button>
            <button class="confirm" :class="{ remove: action === 'delete' }"
              :disabled="action === 'rename' && !title.trim()" @click="confirm">{{ action === 'rename' ? '保存' : '删除' }}</button>
          </view>
        </template>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.history-mask, .dialog-mask {
  position: absolute; inset: 0; z-index: 50;
  display: flex; background: rgba(6, 24, 25, .55);
}
.drawer {
  display: flex; flex-direction: column; width: 84%; height: 100%;
  background: #fff; border-radius: 0 28rpx 28rpx 0; color: #111918;
  padding: calc(env(safe-area-inset-top, 0px) + 28rpx) 26rpx var(--safe-bottom, 0px);
  animation: open-drawer .19s ease-out;
}
@keyframes open-drawer { from { transform: translateX(-100%); } to { transform: translateX(0); } }
.heading {
  display: flex; align-items: center; justify-content: space-between;
  font-weight: 695; font-size: 47rpx; padding-left: 12rpx; margin: 8rpx 0 33rpx;
}
.close { width: 76rpx; height: 84rpx; display: flex; align-items: center; justify-content: center; }
.new {
  display: flex; flex: none; justify-content: center; align-items: center; gap: 12rpx;
  border-radius: 31rpx; background: linear-gradient(112deg, #009978, #008672);
  height: 94rpx; color: #fff; font-weight: 640; font-size: 35rpx;
  margin: 44rpx 4rpx 20rpx;
}
.history { flex: 1; min-height: 0; height: 0; }
.group + .group { border-top: 1px solid #dfe6e9; }
.group { padding: 25rpx 0 10rpx; }
.when { color: #576165; font-size: 32rpx; font-weight: 590; margin: 0 0 18rpx 12rpx; }
.row { display: flex; align-items: center; border-radius: 20rpx; }
.selected { background: #e1faf1; }
.select {
  display: flex; flex: 1; align-items: center; min-width: 0; height: 92rpx;
  gap: 19rpx; padding-left: 16rpx; font-size: 33rpx; font-weight: 550; text-align: left;
}
.title, .menu-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.title { flex: 1; }
.badge {
  font-size: 24rpx; padding: 4rpx 13rpx; border-radius: 30rpx;
  color: #007556; background: #c6f6e7; font-weight: 580;
}
.more { display: flex; justify-content: center; align-items: center; height: 90rpx; width: 78rpx; }
.privacy {
  flex: none; display: flex; align-items: center; justify-content: center; gap: 14rpx;
  color: #52635f; padding: 28rpx 0 43rpx; font-size: 28rpx;
}
.empty {
  margin-top: 16%; text-align: center; color: #64736f; font-size: 27rpx;
  image { width: 168rpx; height: 168rpx; }
}
.empty-heading { font-size: 33rpx; font-weight: 610; color: #252f2c; margin: 18rpx 0 10rpx; }
.dialog-mask { align-items: center; justify-content: center; }
.dialog {
  width: 620rpx; min-width: 0; background: #fff; border-radius: 33rpx; padding: 30rpx;
  text-align: center; font-size: 32rpx; box-shadow: 0 15rpx 42rpx #16483c22;
}
.menu-title { color: #52625d; font-size: 28rpx; margin: 6rpx 0 28rpx; }
.option { line-height: 92rpx; border-top: 1px solid #e5eeeb; }
.option:last-child { line-height: 80rpx; margin-bottom: -9rpx; }
.danger { color: #c14236; }
.dialog-title { font-size: 36rpx; font-weight: 650; margin: 6rpx 0 28rpx; }
.entry {
  border: 2rpx solid #95c2b5; border-radius: 15rpx;
  padding: 0 19rpx; height: 90rpx; text-align: left;
}
.warning { color: #51645f; font-size: 29rpx; text-align: left; }
.buttons {
  display: flex; gap: 20rpx; margin-top: 32rpx;
  button { flex: 1; line-height: 80rpx; border-radius: 21rpx; font-weight: 560; }
}
.cancel { background: #f0f6f5; }
.confirm {
  color: #fff; background: #00866f;
  &.remove { background: #bc4239; }
  &[disabled] { opacity: .5; }
}
</style>
