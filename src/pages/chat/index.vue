<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { onLoad, onReady, onShow } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import BottomTabs from '@/components/BottomTabs.vue'
import { useHealthStore } from '@/stores/health'
import { useAgentStore } from '@/stores/agent'
import { isMetricKey } from '@/stores/wearables'
import { useConversation } from './conversation'
import FamilySwitch from '@/components/FamilySwitch.vue'
import AgentWelcome from './AgentWelcome.vue'
import HistoryDrawer from './HistoryDrawer.vue'
import IntakeCards from './IntakeCards.vue'
import PredictingCard from './PredictingCard.vue'
import ChatEntry from './ChatEntry.vue'
import AgentComposer from './AgentComposer.vue'

const store = useHealthStore()
const agent = useAgentStore()
const { thread, ask, prompts } = useConversation()
const drawer = ref(false)
const composeId = ref(0)
const composer = ref<{ closeTools: () => void }>()
const scrollTarget = ref('')
const viewId = computed(() => store.member.id + '-' + (thread.value?.id || 'new'))

onLoad(options => {
  const topic = options?.topic
  if (topic === 'metric' && options?.member === store.member.id && isMetricKey(options?.metric)) {
    const day = Number(options.day)
    agent.openMetric(options.metric, Number.isInteger(day) && day >= 0 && day <= 6 ? day : 6)
  }
  if (topic === 'predict' || topic === 'risk' || topic === 'tasks') agent.openTopic(topic, options?.report)
})
onShow(() => {
  agent.resumeJobs()
  scrollLatest()
})
onReady(() => scrollLatest())

async function scrollTo(id: string) {
  scrollTarget.value = ''
  await nextTick()
  scrollTarget.value = id
}
function scrollLatest() {
  scrollTo(thread.value ? 'conversation-end' : 'conversation-start')
}
function showHistory() {
  composer.value?.closeTools()
  uni.hideKeyboard()
  drawer.value = true
}
function select(id = '') {
  drawer.value = false
  composer.value?.closeTools()
  if (!id) composeId.value++
  agent.select(id)
  scrollLatest()
}
function send(text: string) {
  composer.value?.closeTools()
  ask(text)
  const t = thread.value
  if (t?.draft && t.messages[t.messages.length - 1]?.reply && t.messages[t.messages.length - 1]?.text === text) {
    scrollTo('message-' + (t.messages.length - 1))
  } else scrollLatest()
}
function attach(kind: 'image' | 'pdf', path: string) {
  agent.attach(kind, path)
  if (thread.value?.draft) scrollTo('message-' + (thread.value.messages.length - 1))
  else scrollLatest()
}
watch([viewId, () => thread.value?.job?.id], scrollLatest, { flush: 'post' })
</script>

<template>
  <PageShell title="小亦 AI" mode="chat" @history="showHistory" @create="select()">
    <FamilySwitch />
    <scroll-view :key="viewId" class="thread" scroll-y :scroll-into-view="scrollTarget"
      :show-scrollbar="false" @click="composer?.closeTools()">
      <view id="conversation-start" />
      <AgentWelcome v-if="!thread" @ask="send" />
      <view v-else class="messages">
        <view v-for="(message, i) in thread.messages" :id="'message-' + i" :key="i">
          <ChatEntry :message="message" @ask="send" />
        </view>
        <IntakeCards v-if="thread.draft" :key="thread.id" :draft="thread.draft" @change="agent.updateDraft"
          @submit="agent.submit" @layout="scrollLatest" />
        <PredictingCard v-else-if="thread.job" :stage="agent.stage" />
      </view>
      <view id="conversation-end" class="end" />
    </scroll-view>
    <scroll-view v-if="prompts.length" class="suggestions" scroll-x :show-scrollbar="false">
      <view class="choices">
        <button v-for="prompt in prompts" :key="prompt" class="choice" @click="send(prompt)">{{ prompt }}</button>
      </view>
    </scroll-view>
    <AgentComposer :key="viewId + composeId" ref="composer" :busy="!!thread?.job" @ask="send" @attach="attach" @layout="scrollLatest" />
    <BottomTabs current="chat" @reselect="scrollLatest" />
    <HistoryDrawer v-if="drawer" :items="agent.history" :current="thread?.id || ''"
      @close="drawer = false" @create="select()" @select="select" @rename="agent.rename" @remove="agent.remove" />
  </PageShell>
</template>

<style scoped lang="scss">
.thread { height: 0; min-height: 0; flex: 1; }
.messages { padding-top: 8rpx; }
.end { height: 2rpx; }
.suggestions { flex: none; white-space: nowrap; }
.choices { display: inline-flex; gap: 14rpx; padding: 8rpx 24rpx; }
.choice {
  flex: none; color: #007b65; border: 2rpx solid #009778;
  background: white; font-size: 28rpx; line-height: 62rpx;
  font-weight: 540; border-radius: 42rpx; padding: 0 24rpx;
}
</style>
