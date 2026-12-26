<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import FamilySwitch from '@/components/FamilySwitch.vue'
import PageShell from '@/components/PageShell.vue'
import { useAgentStore } from '@/stores/agent'
import { useHealthStore } from '@/stores/health'
import { openConversation, openPage, takeRiskTarget } from '@/utils/navigation'
import PredictionHistory from './PredictionHistory.vue'

const store = useHealthStore()
const agent = useAgentStore()
const sections = [
  { id: 'personal', label: '个人信息' },
  { id: 'records', label: '历年体检报告' },
  { id: 'predictions', label: 'AI 预测报告' },
] as const
const tab = ref<typeof sections[number]['id']>('personal')
function selectTab(name?: string) {
  tab.value = sections.find(section => section.id === name)?.id ?? 'personal'
}
onLoad(options => selectTab(options?.tab))
onShow(() => {
  const target = takeRiskTarget('archive')
  if (target) selectTab(target.tab)
})

const predictionAction = computed(() => agent.active?.job ? '查看预测进度'
  : agent.active?.draft ? '继续填写预测资料' : '开始新的 AI 预测')
const latestFirst = computed(() => [...store.reports].reverse())
const metrics = [
  { key: 'weight', label: '体重', unit: 'kg' },
  { key: 'pressure', label: '血压', unit: 'mmHg' },
  { key: 'glucose', label: '空腹血糖', unit: 'mmol/L' },
  { key: 'tg', label: '甘油三酯', unit: 'mmol/L' },
] as const
const duplicateYear = computed(() => {
  const years = store.reports.map(report => report.date.slice(0, 4))
  return new Set(years).size < years.length
})
function openRecord(id: string, edit = false) {
  uni.navigateTo({ url: '/pages/record/index?id=' + encodeURIComponent(id) + (edit ? '&edit=1' : '') })
}
</script>

<template>
  <PageShell mode="archive" title="管理健康档案">
    <view class="members"><FamilySwitch compact /></view>
    <view class="archive-tabs">
      <button v-for="section in sections" :key="section.id" class="section"
        :class="{ selected: tab === section.id }" :aria-pressed="tab === section.id"
        @click="tab = section.id">{{ section.label }}</button>
    </view>
    <scroll-view :key="store.member.id + tab" class="list" scroll-y :show-scrollbar="false">
      <PredictionHistory v-if="tab === 'predictions'" />
      <view v-else-if="tab === 'personal'" class="body">
        <view class="card personal">
          <view class="heading">
            <text>个人信息</text>
            <button class="edit-profile" aria-label="编辑个人信息" @click="openPage('personal')">
              <image class="pen" src="/static/icons/edit.svg" />编辑
            </button>
          </view>
          <view class="identity">
            <image class="avatar" :src="'/static/art/' + store.member.id + '.png'" />
            <view>
              <view class="label">{{ store.member.label }}</view>
              <view class="gender">{{ store.profile.gender }} · {{ store.member.age }} 岁</view>
            </view>
          </view>
          <view class="item">
            <text class="key">出生年月</text>
            <text>{{ store.profile.birthMonth.replace('-', ' 年 ') }} 月</text>
          </view>
          <view class="item">
            <text class="key">已确诊疾病</text>
            <view class="conditions">
              <text v-for="name in store.profile.conditions" :key="name" class="tag"
                :class="{ neutral: name === '无' || name === '暂不清楚' }">{{ name }}</text>
              <text v-if="!store.profile.conditions.length" class="muted">未填写</text>
            </view>
          </view>
          <view class="item">
            <text class="key">长期用药</text>
            <text :class="{ muted: !store.profile.medications || store.profile.medications === '暂不清楚' }">{{ store.profile.medications || '未填写' }}</text>
          </view>
          <view class="item">
            <text class="key">过敏史</text>
            <text :class="{ muted: !store.profile.allergies || store.profile.allergies === '暂不清楚' }">{{ store.profile.allergies || '未填写' }}</text>
          </view>
          <view class="item">
            <text class="key">家族病史</text>
            <text :class="{ muted: !store.profile.familyHistory || store.profile.familyHistory === '暂不清楚' }">{{ store.profile.familyHistory || '未填写' }}</text>
          </view>
        </view>
      </view>
      <view v-else class="body">
        <view class="card comparison">
          <view class="heading">
            <image class="trend" src="/static/icons/compare.svg" mode="aspectFit" />
            <text>历年指标对比</text>
            <text class="sample">示例数据</text>
          </view>
          <view class="row years">
            <text class="indicator">指标</text>
            <view v-for="report in store.reports" :key="report.id" class="col">
              {{ report.date.slice(0, 4) }}年
              <view v-if="duplicateYear" class="unit">{{ report.date.slice(5).replace('-', '/') }}</view>
            </view>
          </view>
          <view v-for="m in metrics" :key="m.key" class="row" :class="m.key">
            <view class="indicator">
              <view>{{ m.label }}</view>
              <view class="unit">({{ m.unit }})</view>
            </view>
            <view v-for="report in store.reports" :key="report.id" class="col">{{ report[m.key] }}</view>
          </view>
        </view>

        <view class="card history">
          <view class="heading">
            <text>历年报告单</text>
            <text class="sample">共 {{ store.reports.length }} 份</text>
          </view>
          <view v-for="report in latestFirst" :key="report.id" class="record">
            <button class="report-title" @click="openRecord(report.id)">
              <image class="file" src="/static/icons/report-file.svg" mode="aspectFit" />
              <view>
                <view>{{ report.date.slice(0, 4) }} 年体检报告</view>
                <view class="date">{{ report.date.split('-').join('.') }}</view>
              </view>
            </button>
            <button class="view" :aria-label="'查看 ' + report.date + ' 报告'" @click="openRecord(report.id)">查看</button>
            <button class="edit" :aria-label="'编辑 ' + report.date + ' 报告'" @click="openRecord(report.id, true)">
              <image class="pen" src="/static/icons/edit.svg" />编辑
            </button>
          </view>
        </view>
      </view>
    </scroll-view>
    <view v-if="tab !== 'personal'" class="actions">
      <button v-if="tab === 'records'" class="upload" @click="openPage('report')"><view class="plus" />上传报告单</button>
      <button v-else class="predict" @click="openConversation('predict')">{{ predictionAction }}</button>
    </view>
  </PageShell>
</template>

<style lang="scss" scoped>
$teal: #007c66;
$line: 1px solid #e1eaeb;
.members { flex: none; padding: 4rpx 29rpx 24rpx; }
.archive-tabs {
  flex: none; display: flex; justify-content: space-between; padding: 0 36rpx;
  background: #fff; border-radius: 28rpx 28rpx 0 0; border-bottom: $line;
}
.section {
  position: relative; color: #586671; font-size: 32rpx; line-height: 96rpx; font-weight: 550;
  &.selected { color: $teal; font-weight: 700; }
  &.selected::before {
    content: ''; position: absolute; bottom: 5rpx; left: 0; right: 0;
    height: 6rpx; border-radius: 4rpx; background: #00977b;
  }
}
.list { flex: 1; min-height: 0; height: 0; }
.body { padding: 22rpx 25rpx calc(26rpx + var(--safe-bottom, 0px)); color: #121919; }
.card {
  padding: 16rpx 26rpx 13rpx;
  border-radius: 31rpx;
  background: #fff;
  box-shadow: 0 7rpx 22rpx rgba(21,101,87,.08), 0 1rpx 5rpx #174f4810;
  & + & { margin-top: 21rpx; }
}
.heading {
  display: flex; align-items: center; min-height: 56rpx;
  font-size: 37rpx; font-weight: 690; line-height: 1.2;
}
.pen { width: 33rpx; height: 33rpx; margin-right: 10rpx; }
.edit-profile {
  display: flex; align-items: center; margin-left: auto; padding-left: 24rpx;
  font-size: 30rpx; color: $teal; line-height: 62rpx; font-weight: 600;
}
.identity { display: flex; align-items: center; gap: 29rpx; margin: 22rpx 0 26rpx 6rpx; }
.avatar { width: 116rpx; height: 116rpx; border-radius: 50%; }
.label { font-size: 40rpx; font-weight: 700; }
.gender { font-size: 29rpx; color: #54636c; }
.item {
  display: flex; align-items: center; min-height: 96rpx; padding: 15rpx 0;
  font-size: 30rpx; line-height: 1.4; font-weight: 520; word-break: break-all;
  & + & { border-top: $line; }
}
.key { flex: none; width: 232rpx; color: #4f5d66; }
.muted { color: #5b6771; }
.conditions { display: flex; flex-wrap: wrap; gap: 10rpx 16rpx; }
.tag {
  padding: 3rpx 18rpx; border-radius: 13rpx; font-size: 27rpx;
  background: #d6f8eb; color: #00644e; font-weight: 610;
  &.neutral { background: #f0f4f4; color: #54636c; }
}
.comparison { padding: 16rpx 20rpx 10rpx; }
.comparison .heading { margin: 0 6rpx 10rpx; }
.trend { width: 48rpx; height: 42rpx; margin-right: 16rpx; }
.sample { color: #5e6771; margin-left: auto; font-size: 26rpx; font-weight: 480; }
.row { display: flex; align-items: center; min-height: 76rpx; font-size: 30rpx; line-height: 1.12; }
.row:not(.years) + .row { border-top: $line; }
.years { padding: 11rpx 0; min-height: 50rpx; font-weight: 620; background: #def9f0; border-radius: 14rpx; }
.indicator { width: 27%; padding-left: 13rpx; font-size: 28rpx; font-weight: 590; }
.col { flex: 1; text-align: center; font-variant-numeric: tabular-nums; }
.unit { font-size: 23rpx; color: #5e6971; font-weight: 430; margin-top: 2rpx; }
.history { padding-bottom: 8rpx; }
.history .heading { margin-bottom: 5rpx; }
.record {
  display: flex; align-items: center; justify-content: space-between; gap: 8rpx;
  & + & { border-top: $line; }
}
.report-title {
  flex: 1; display: flex; align-items: center; text-align: left; min-height: 96rpx;
  font-size: 28rpx; font-weight: 600; line-height: 1.25;
}
.file { width: 49rpx; height: 62rpx; margin-right: 19rpx; flex: none; }
.date { font-size: 25rpx; margin-top: 5rpx; color: #586570; font-weight: 430; }
.view, .edit { font-weight: 590; font-size: 28rpx; color: $teal; }
.view { width: 101rpx; line-height: 86rpx; }
.edit {
  background: #def9f0; display: flex; align-items: center; justify-content: center;
  width: 149rpx; height: 63rpx; border-radius: 15rpx;
}
.actions {
  padding: 21rpx 32rpx calc(23rpx + var(--safe-bottom, 0px));
  background: white; box-shadow: 0 -6rpx 20rpx #207a680d; border-radius: 32rpx 32rpx 0 0;
}
.upload, .predict {
  display: flex; align-items: center; justify-content: center; gap: 18rpx; width: 100%;
  font-size: 37rpx; font-weight: 660; line-height: 92rpx; color: white;
  background: linear-gradient(110deg, #00a389, #008977); border-radius: 24rpx;
}
.plus { position: relative; width: 40rpx; height: 6rpx; border-radius: 6rpx; background: white; }
.plus::before { content: ''; position: absolute; inset: 0; background: white; border-radius: inherit; transform: rotate(90deg); }
</style>
