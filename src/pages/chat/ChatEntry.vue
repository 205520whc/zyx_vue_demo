<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHealthStore } from '@/stores/health'
import { useAgentStore, type Message } from '@/stores/agent'
import { openPage, openRecords, openRiskReport } from '@/utils/navigation'
import { reportLabel } from '@/utils/risks'
import PredictionReport from './PredictionReport.vue'

const props = defineProps<{ message: Message }>()
const emit = defineEmits<{ ask: [text: string] }>()
const store = useHealthStore()
const agent = useAgentStore()
const expanded = ref(false)
const report = computed(() => agent.findReport(props.message.reportId))
const metric = computed(() => agent.active?.metric)
const file = computed(() => agent.previews[props.message.file?.id ?? ''])
const checklist = [
  { key: 'glucose', label: '测量血糖' },
  { key: 'pressure', label: '记录血压' },
  { key: 'walk', label: '晚饭后散步' },
] as const
const completed = computed(() => checklist.filter(item => store.tasks[item.key]).length)

function fullReport() {
  openRiskReport(report.value?.id ?? agent.reports[0].id)
}
function askReport(text: string) {
  const thread = agent.active
  if (thread && report.value && !thread.draft && !thread.job) {
    thread.reportId = report.value.id
    thread.focus = 'risk'
    delete thread.previousId
    delete thread.disease
  }
  emit('ask', text)
}
function preview() {
  if (!file.value) return
  if (props.message.file?.kind === 'image') {
    uni.previewImage({ urls: [file.value] })
    return
  }
  // #ifdef H5
  window.open(file.value, '_blank', 'noopener,noreferrer')
  // #endif
  // #ifdef MP-WEIXIN
  uni.openDocument({ filePath: file.value, fileType: 'pdf', fail: () => {
    uni.showToast({ title: '无法预览这份 PDF', icon: 'none' })
  } })
  // #endif
}
function showTrend() {
  const item = metric.value
  if (!item) return
  const pages = getCurrentPages()
  if (pages[pages.length - 2]?.route === 'pages/metrics/detail') uni.navigateBack()
  else uni.navigateTo({ url: '/pages/metrics/detail?metric=' + item.key + '&day=' + item.day })
}
</script>

<template>
  <view class="entry">
    <view v-if="message.text || message.file" class="message sent">
      <button v-if="message.file" :disabled="!file" class="bubble attachment" @click="preview">
        <text v-if="!file">附件预览已过期</text>
        <image v-else-if="message.file.kind === 'image'" class="photo" :src="file" mode="aspectFill" />
        <text v-else>预览 PDF 附件 〉</text>
      </button>
      <view v-else class="bubble">{{ message.text }}</view>
    </view>
    <view v-if="message.card === 'metric' && metric" class="panel metric-context">
      <view class="heading">{{ store.owner }}的{{ metric.label }}<text>模拟数据</text></view>
      <view class="context-rows">
        <text class="metric-value">{{ metric.reading }}</text>
        <text class="metric-source">{{ metric.device }}</text>
      </view>
      <button class="link" @click="showTrend">查看近 7 天趋势 〉</button>
    </view>
    <view v-if="message.reply" class="message">
      <image class="portrait" src="/static/art/assistant.png" mode="aspectFit" />
      <view class="bubble response">{{ message.reply }}</view>
    </view>
    <view v-if="message.card === 'tasks'" class="panel checklist">
      <view class="heading">{{ store.owner }}的今日任务<text>{{ completed }} / 3</text></view>
      <button v-for="item in checklist" :key="item.key" class="task" role="checkbox"
        :aria-checked="store.tasks[item.key]" :aria-label="item.label + (store.tasks[item.key] ? '，已打卡' : '，待打卡')"
        @click="store.toggleTask(item.key)">
        <uni-icons :type="store.tasks[item.key] ? 'checkbox-filled' : 'circle'" size="22" :color="store.tasks[item.key] ? '#009176' : '#a6b2b8'" />
        <text>{{ item.label }}</text>
        <text class="state">{{ store.tasks[item.key] ? '已完成' : '去打卡' }}</text>
      </button>
    </view>
    <view v-if="message.card === 'data' || message.card === 'lab'" class="links">
      <button v-if="message.card === 'data'" class="link" @click="openPage('metrics')">查看 11 项健康数据 〉</button>
      <template v-else>
        <button class="link" @click="openRecords">查看历年体检</button>
        <button class="link" @click="openPage('report')">解析示例报告 〉</button>
      </template>
    </view>
    <view v-if="message.card === 'answers' && report" class="panel confirmed">
      <button class="heading" :aria-expanded="expanded" @click="expanded = !expanded">
        <text>已确认预测资料</text><text>{{ expanded ? '收起' : '查看问答' }} 〉</text>
      </button>
      <view v-if="expanded">
        <view v-for="answer in report.assessment.answers" :key="answer.question" class="answer">
          <text>{{ answer.question }}</text><text>{{ answer.answer }}</text>
        </view>
        <button class="link" @click="fullReport">查看本次评估资料 〉</button>
      </view>
    </view>
    <PredictionReport v-if="message.card === 'report'" :risks="report?.member.risks ?? store.member.risks"
      :caption="report ? store.owner + '的风险报告 · ' + reportLabel(report, agent.reports) : '这是' + store.owner + '的风险预测示例。'"
      @open="fullReport" @ask="askReport" />
  </view>
</template>

<style scoped lang="scss">
.entry { padding: 1rpx 0; color: #11181a; font-size: 31rpx; }
.message { display: flex; align-items: flex-start; margin: 14rpx 25rpx 21rpx; }
.sent { justify-content: flex-end; }
.portrait { flex: none; width: 76rpx; height: 76rpx; margin-right: 17rpx; }
.bubble, .panel, .link {
  background: #fff; border-radius: 28rpx;
  box-shadow: 0 5rpx 17rpx rgba(14, 76, 65, .085);
}
.bubble {
  width: fit-content; max-width: 85%; padding: 16rpx 26rpx; line-height: 1.48;
  white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-word; text-align: left;
}
.sent .bubble { background: #bbf8e1; }
.sent .attachment { display: flex; padding: 15rpx 24rpx; font-size: 29rpx; }
.photo { width: 310rpx; height: 290rpx; border-radius: 20rpx; }
.panel { margin: 15rpx 26rpx 26rpx; padding: 25rpx 30rpx; }
.heading, .context-rows, .task, .answer {
  width: 100%; display: flex; justify-content: space-between; align-items: center; text-align: left; gap: 12rpx;
}
.heading { font-size: 34rpx; font-weight: 650; }
.heading text:last-child, .state { color: #007a66; font-size: 27rpx; font-weight: 550; }
.checklist .heading { margin-bottom: 10rpx; }
.task { min-height: 93rpx; justify-content: flex-start; border-top: 1px solid #e3eeeb; }
.state { margin-left: auto; }
.answer { margin-top: 14rpx; font-size: 28rpx; color: #516160; }
.answer text:last-child { color: #172a26; text-align: right; }
.metric-value { font-weight: 700; color: #015b4c; font-size: 40rpx; }
.context-rows { margin-top: 10rpx; flex-wrap: wrap; }
.metric-source { color: #536b69; font-size: 25rpx; }
.links { margin: 0 25rpx 20rpx 116rpx; display: flex; gap: 14rpx; }
.link { font-size: 28rpx; color: #00765f; padding: 14rpx 20rpx; font-weight: 540; }
.panel .link { box-shadow: none; padding: 12rpx 0 0; margin-top: 18rpx; width: 100%; border-top: 1px solid #dfebe7; border-radius: 0; }
</style>
