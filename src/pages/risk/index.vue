<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import RiskSheet from '@/components/RiskSheet.vue'
import { useAgentStore } from '@/stores/agent'
import { diseases, useHealthStore } from '@/stores/health'
import { downloadReport, reportFields } from '@/utils/download'
import { openConversation, openRiskComparison, openTwin, takeRiskTarget } from '@/utils/navigation'
import { reportLabel, riskColors, riskIcons } from '@/utils/risks'

const store = useHealthStore()
const agent = useAgentStore()
const reportId = ref('')
const report = computed(() => agent.findReport(reportId.value) ?? agent.reports[0])
const dateLabel = computed(() => reportLabel(report.value, agent.reports))
const position = computed(() => agent.reports.findIndex(r => r.id === report.value.id))
const earliest = computed(() => position.value === agent.reports.length - 1)
const fields = computed(() => reportFields(report.value.member, report.value.assessment))
const selected = ref<number | null>(null)
const expanded = ref(false)
const scrollTarget = ref('')

function loadReport(id?: string, disease?: string) {
  reportId.value = agent.findReport(id)?.id ?? agent.reports[0].id
  const index = disease && /^\d+$/.test(disease) ? Number(disease) : -1
  selected.value = index >= 0 && index < diseases.length ? index : null
  expanded.value = false
  scrollTarget.value = 'report-top'
}

onLoad(options => loadReport(options?.report, options?.disease))
onShow(() => {
  const target = takeRiskTarget('risk')
  if (target) loadReport(target.report, target.disease)
})
watch(() => store.member.id, () => loadReport())

async function toggleDetails() {
  expanded.value = !expanded.value
  scrollTarget.value = ''
  await nextTick()
  if (expanded.value) scrollTarget.value = 'info'
}

function compare() {
  // The oldest report can still be compared to the one immediately after it.
  const newer = earliest.value ? agent.reports[position.value - 1] : report.value
  if (newer) openRiskComparison(newer.id)
}
</script>

<template>
  <PageShell :title="store.owner + '的风险报告'" mode="risk">
    <scroll-view class="content" scroll-y :scroll-into-view="scrollTarget" scroll-with-animation :show-scrollbar="false">
      <view id="report-top" class="report">
        <view class="identity">
          <image class="avatar" :src="'/static/art/' + store.member.id + '.png'" mode="aspectFit" />
          <view>
            <view class="stamp">
              <text class="date" :class="{ compact: dateLabel.length > 10 }">{{ dateLabel }}</text>
              <text class="badge" :class="{ historical: position > 0 }">{{ position === 0 ? '最新' : '历史' }}</text>
            </view>
            <text class="caption">自研模型预测 · 示例数据</text>
          </view>
        </view>

        <view class="card risks">
          <view class="heading">
            <text class="title">未来 3 年发病概率</text>
            <text class="caption">共 {{ diseases.length }} 项</text>
          </view>
          <button v-for="(name, i) in diseases" :key="name" class="disease" :class="'series-' + i"
            :aria-label="name + ' ' + report.member.risks[i] + '%，查看解读'" @click="selected = i">
            <image class="organ" :src="riskIcons[i]" mode="aspectFit" />
            <text class="name">{{ name }}</text>
            <text class="probability" :style="{ color: riskColors[i] }">{{ report.member.risks[i] }}%</text>
            <view class="arrow" />
          </button>
          <view class="legend">点击病种查看小亦 AI 解读</view>
        </view>

        <view id="info" class="card info">
          <button class="details" :aria-expanded="expanded" @click="toggleDetails">
            <image class="doc" src="/static/icons/analysis.svg" />
            <text class="detail-title">本次评估资料</text>
            <text class="caption">已核对</text>
            <view class="arrow" :class="{ up: expanded }" />
          </button>
          <view v-if="expanded" class="detail-body">
            <view v-for="row in fields" :key="row.label" class="entry">
              <text>{{ row.label }}</text><text>{{ row.value }}</text>
            </view>
            <view v-for="item in report.assessment.answers" :key="item.question" class="entry">
              <text>{{ item.question }}</text><text>{{ item.answer }}</text>
            </view>
            <view class="hint">本次评估资料会显示在 PDF 中。演示使用预设概率，修改资料不会触发真实预测。</view>
          </view>
        </view>

        <view class="shortcuts">
          <button v-if="agent.reports.length > 1" class="compare" @click="compare">{{ earliest ? '与下次对比' : '与上次对比' }}</button>
          <button class="twin" @click="openTwin(report.id)">查看数字孪生</button>
        </view>
        <view class="notice">示例数据仅供参考，不能用于诊断。</view>
      </view>
    </scroll-view>

    <view class="actions">
      <button class="download" @click="downloadReport(report.member, report.assessment, report.created)">下载 PDF 报告</button>
      <button class="follow" @click="openConversation('risk', report.id)">继续问小亦 AI</button>
    </view>
    <RiskSheet v-if="selected !== null" :report="report" :disease="selected" in-report @close="selected = null" />
  </PageShell>
</template>

<style scoped lang="scss">
@import './report.scss';
.stamp { display: flex; align-items: center; gap: 18rpx; margin-bottom: 5rpx; }
.date {
  font-size: 49rpx;
  line-height: 1.23;
  font-weight: 720;
  &.compact { font-size: 34rpx; }
}
.badge {
  font-size: 28rpx; font-weight: 620; border-radius: 10rpx;
  padding: 0 12rpx; background: #cff8ea; color: #007760; white-space: nowrap;
  &.historical { color: #526172; background: #e7eef1; }
}
.risks { padding-top: 24rpx; }
.risks .heading { margin-bottom: 12rpx; }
.disease {
  display: flex; width: 100%; align-items: center; height: 114rpx;
  & + & { border-top: 1px solid #e0e7ed; }
  .organ { flex: none; width: 98rpx; height: 94rpx; margin-right: 30rpx; }
  .name { font-size: 37rpx; font-weight: 650; }
  .probability {
    margin-left: auto; font-size: 59rpx; line-height: 1.2; font-weight: 710;
    white-space: nowrap; font-variant-numeric: tabular-nums;
  }
  .arrow { margin: 0 8rpx 0 39rpx; width: 20rpx; height: 20rpx; transform: rotate(-45deg); }
}
.legend { text-align: center; font-size: 26rpx; line-height: 41rpx; padding: 9rpx 0 22rpx; color: #566571; }
.info { margin-top: 26rpx; }
.details { display: flex; align-items: center; width: 100%; height: 91rpx; }
.doc { width: 38rpx; height: 38rpx; margin-right: 16rpx; }
.detail-title { font-size: 33rpx; font-weight: 630; }
.caption { margin-left: auto; }
.entry {
  display: flex; justify-content: space-between; align-items: center; gap: 22rpx;
  border-top: 1px solid #e7efee; padding: 16rpx 0; color: #566571; font-size: 28rpx;
  text:last-child { flex: none; max-width: 55%; color: #152321; text-align: right; }
}
.hint { font-size: 25rpx; color: #5a6c68; padding: 10rpx 0 24rpx; }
.shortcuts {
  display: flex; gap: 18rpx; margin-top: 26rpx;
  button { flex: 1; font-size: 33rpx; font-weight: 640; line-height: 86rpx; border-radius: 19rpx; }
  .compare { color: #00755e; background: #cff8eb; }
  .twin { color: white; background: linear-gradient(105deg, #00a18a, #008775); }
}
</style>
