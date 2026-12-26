<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useAgentStore } from '@/stores/agent'
import PageShell from '@/components/PageShell.vue'
import { diseases, useHealthStore } from '@/stores/health'
import { downloadReport, reportFields } from '@/utils/download'
import { openConversation } from '@/utils/navigation'
import RiskChart from './RiskChart.vue'

const store = useHealthStore()
const agent = useAgentStore()
const reportId = ref('')
const report = computed(() => agent.findReport(reportId.value))
const member = computed(() => report.value?.member ?? store.member)
const assessment = computed(() => report.value?.assessment ?? null)
const fields = computed(() => reportFields(member.value, assessment.value))
const versions = computed(() => agent.reports.map((r, i) => {
  const date = new Date(r.created)
  const pad = (v: number) => String(v).padStart(2, '0')
  return '第 ' + (agent.reports.length - i) + ' 次 · ' + (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日 ' +
    pad(date.getHours()) + ':' + pad(date.getMinutes())
}))
const version = computed(() => agent.reports.findIndex(r => r.id === reportId.value))
function changeVersion(index: number) {
  reportId.value = agent.reports[index]?.id ?? 'sample'
  expanded.value = null
  selected.value = 0
}
const selected = ref(0)
const people = ref(100)
const expanded = ref<'example' | 'info' | null>(null)
const scrollTarget = ref('')
const percentage = computed(() => member.value.risks[selected.value])
// Use groups of 200 for a half-percent risk to keep people counts whole.
const group = computed(() => Number.isInteger(percentage.value) ? 100 : 200)
const count = computed(() => Math.round(people.value * percentage.value / 100))

onLoad(options => {
  reportId.value = options?.report || agent.reports[0]?.id || 'sample'
  const index = Number(options?.disease)
  if (Number.isInteger(index) && index >= 0 && index < diseases.length) selected.value = index
  people.value = group.value
})

watch(group, value => { people.value = value })

watch(() => store.member.id, () => {
  reportId.value = agent.reports[0]?.id || 'sample'
  selected.value = 0
  people.value = group.value
  expanded.value = null
  scrollTarget.value = ''
})

async function toggle(section: 'example' | 'info') {
  expanded.value = expanded.value === section ? null : section
  if (expanded.value !== 'example') people.value = group.value
  scrollTarget.value = ''
  await nextTick()
  if (expanded.value) scrollTarget.value = section
}

</script>

<template>
  <PageShell :title="store.owner + '的风险报告'" mode="risk">
    <scroll-view class="content" scroll-y :scroll-into-view="scrollTarget" scroll-with-animation :show-scrollbar="false">
      <view class="report">
        <view class="title">未来 3 年发病风险</view>
        <view class="caption">自研模型预测 · 模拟数据</view>
        <picker v-if="versions.length && version >= 0" :range="versions" :value="version" @change="changeVersion(Number($event.detail.value))">
          <view class="version"><text>{{ versions[version] }}</text><text>历史报告 〉</text></view>
        </picker>
        <RiskChart v-model="selected" :risks="member.risks" />

        <view id="example" class="interpretation">
          <image class="portrait" src="/static/art/assistant.png" mode="aspectFit" />
          <view class="description">
            <view class="section-head">
              <text>小亦 AI 解读</text>
              <button class="switch" :aria-expanded="expanded === 'example'" @click="toggle('example')">
                {{ expanded === 'example' ? '收起' : '换算人数' }}
              </button>
            </view>
            <view class="quote" aria-live="polite">每 {{ people }} 位情况相似的人中，预计约 <text class="highlight">{{ count }} 位</text>会在未来 3 年内患{{ diseases[selected] }}。</view>
            <view v-if="expanded === 'example'" class="simulation">
              <view class="example-title">假设有 {{ people }} 人，比例保持 {{ percentage }}%</view>
              <slider
                :value="people" :min="group" :max="1000" :step="group" :block-size="18"
                active-color="#008e7c" block-color="#008e7c" background-color="#c6e3de"
                aria-label="调整示例总人数"
                @changing="people = $event.detail.value"
                @change="people = $event.detail.value"
              />
              <view class="range"><text>{{ group }} 人</text><text>1000 人</text></view>
            </view>
          </view>
        </view>

        <view class="notice">示例概率仅供演示，不能用于诊断。</view>

        <view id="info" class="info">
          <button class="details" :aria-expanded="expanded === 'info'" @click="toggle('info')">
            <image class="doc" src="/static/icons/analysis.svg" />
            <text class="detail-title">本次评估资料</text>
            <text class="status">{{ assessment ? '已核对' : '来自健康档案' }}</text>
            <view class="arrow" :class="{ up: expanded === 'info' }" />
          </button>
          <view v-if="expanded === 'info'" class="detail-body">
            <view v-for="row in fields" :key="row.label" class="entry">
              <text>{{ row.label }}</text><text>{{ row.value }}</text>
            </view>
            <view v-for="item in assessment?.answers" :key="item.question" class="entry">
              <text>{{ item.question }}</text><text>{{ item.answer }}</text>
            </view>
            <view class="hint">本次填写的资料会显示在 PDF 中。演示使用预设概率，修改资料不会触发真实预测。</view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="actions">
      <button class="download" @click="downloadReport(member, assessment, report?.created)">下载 PDF 报告</button>
      <button class="follow" @click="openConversation('risk', reportId)">继续问小亦 AI</button>
    </view>
  </PageShell>
</template>

<style scoped lang="scss">
$teal: #008e7c;
.content {
  flex: 1;
  min-height: 0;
  height: 0;
  color: #152321;
  background: linear-gradient(164deg, #def8f2, #f6fbfa 36%, #fafdfc);
}
.report { padding: 27rpx 30rpx 40rpx; }
.title { margin-left: 8rpx; font-size: 53rpx; line-height: 72rpx; font-weight: 700; }
.caption {
  margin: 6rpx 8rpx 28rpx;
  font-size: 28rpx;
  color: #59706f;
}
.version {
  display: flex; justify-content: space-between; align-items: center; margin: 0 6rpx 22rpx;
  background: #fff; padding: 18rpx 22rpx; font-size: 26rpx; border-radius: 20rpx; color: #007966;
}
.interpretation {
  margin-top: 36rpx;
  display: flex;
  padding: 26rpx;
  background: linear-gradient(120deg, #e4f9f2, #dcf8f2);
  border-radius: 28rpx;
}
.portrait { width: 88rpx; height: 88rpx; margin-right: 20rpx; border-radius: 50%; }
.description { flex: 1; min-width: 0; }
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 34rpx;
  font-weight: 650;
}
.switch {
  padding: 10rpx;
  font-size: 26rpx;
  font-weight: 500;
  color: #007363;
}
.quote { margin-top: 8rpx; font-size: 31rpx; line-height: 48rpx; }
.highlight { color: #007966; font-weight: 650; }
.simulation {
  margin-top: 24rpx;
  border-top: 1px solid #b8e6db;
  padding: 20rpx 0 0;
  font-size: 26rpx;
  slider { margin: 22rpx 12rpx 12rpx; }
}
.range { display: flex; justify-content: space-between; color: #54716b; font-size: 24rpx; }
.notice { margin: 18rpx 8rpx 30rpx; font-size: 27rpx; color: #667777; }
.info {
  border-radius: 24rpx;
  background: white;
  border: 1px solid #e4efed;
}
.details {
  padding: 24rpx 32rpx;
  display: flex;
  align-items: center;
  width: 100%;
}
.doc { width: 36rpx; height: 36rpx; margin-right: 12rpx; }
.detail-title { font-size: 30rpx; font-weight: 600; }
.status { margin-left: auto; color: #5d7370; font-size: 25rpx; }
.arrow {
  width: 15rpx;
  height: 15rpx;
  margin: -7rpx 3rpx 0 18rpx;
  border: solid #627975;
  border-width: 0 3rpx 3rpx 0;
  transform: rotate(45deg);
  &.up { margin-top: 7rpx; transform: rotate(225deg); }
}
.detail-body { padding: 0 28rpx 28rpx; }
.entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0;
  border-top: 1px solid #ecf1f0;
  font-size: 28rpx;
  color: #526762;
  text:last-child { margin-left: 16rpx; color: #152321; text-align: right; }
}
.hint { padding-top: 12rpx; font-size: 25rpx; line-height: 38rpx; color: #677b77; }
.actions {
  display: flex;
  flex-shrink: 0;
  padding: 22rpx 30rpx calc(24rpx + var(--safe-bottom, 0px));
  border-top: 1px solid #ebf1ef;
  background: #fff;
  button {
    flex: 1;
    font-size: 33rpx;
    font-weight: 600;
    height: 96rpx;
    line-height: 92rpx;
    border-radius: 23rpx;
    white-space: nowrap;
  }
}
.download { margin-right: 22rpx; border: 2rpx solid $teal; color: #007e6f; }
.follow {
  color: #fff;
  background: linear-gradient(105deg, #00a18a, #008775);
  box-shadow: 0 6rpx 18rpx #008e7c24;
}
</style>
