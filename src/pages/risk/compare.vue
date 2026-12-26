<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import { useAgentStore } from '@/stores/agent'
import { diseases, useHealthStore } from '@/stores/health'
import { downloadComparison } from '@/utils/download'
import { askAboutComparison } from '@/utils/navigation'
import { changeLabel, comparisonSummary, reportLabel, riskColors, riskIcons } from '@/utils/risks'

const agent = useAgentStore()
const health = useHealthStore()
const currentId = ref('')
const previousId = ref('')
const showAll = ref(false)

// Reports are newest first. Keep selections by ID so a prediction finishing in
// the background cannot change either date. Never offer an inverted date pair.
const dates = computed(() => agent.reports.map(r => reportLabel(r, agent.reports)))
const currentIndex = computed(() => Math.max(0, agent.reports.findIndex(r => r.id === currentId.value)))
const current = computed(() => agent.reports[currentIndex.value])
const previousIndex = computed(() => {
  const index = agent.reports.findIndex(r => r.id === previousId.value)
  return index > currentIndex.value ? index : currentIndex.value + 1
})
const previous = computed(() => agent.reports[previousIndex.value])
const adjacent = computed(() => previousIndex.value === currentIndex.value + 1)
const earlierDates = computed(() => dates.value.slice(currentIndex.value + 1))
const laterDates = computed(() => dates.value.slice(0, -1))

function selectPair(index: number) {
  const position = Math.min(Math.max(index, 0), agent.reports.length - 2)
  currentId.value = agent.reports[position].id
  previousId.value = agent.reports[position + 1].id
  showAll.value = false
}

function chooseEarlier(index: number) {
  previousId.value = agent.reports[currentIndex.value + 1 + index].id
}

function chooseLater(index: number) {
  // Preserve the chosen start date as long as the pair stays chronological.
  if (index >= previousIndex.value) previousId.value = agent.reports[index + 1].id
  currentId.value = agent.reports[index].id
}

onLoad(options => selectPair(agent.reports.findIndex(r => r.id === options?.report)))
watch(() => health.member.id, () => selectPair(0))

const rows = computed(() => diseases.slice(0, showAll.value ? diseases.length : 3).map((name, i) => {
  const before = previous.value.member.risks[i]
  const after = current.value.member.risks[i]
  return {
    name, before, after, label: changeLabel(after, before),
    direction: after > before ? 'up' : after < before ? 'down' : 'flat',
  }
}))
const summary = computed(() => comparisonSummary(current.value, previous.value, rows.value.length,
  adjacent.value ? '与上次相比' : '与所选日期相比'))
</script>

<template>
  <PageShell title="报告对比" mode="risk">
    <scroll-view class="content" scroll-y :show-scrollbar="false">
      <view class="report">
        <view class="identity">
          <image class="avatar" :src="'/static/art/' + health.member.id + '.png'" mode="aspectFit" />
          <text class="owner">{{ health.member.label }}</text>
          <text class="caption">示例数据</text>
        </view>

        <view class="card dates">
          <picker class="date-picker earlier" :range="earlierDates" :value="previousIndex - currentIndex - 1"
            :disabled="earlierDates.length < 2" @change="chooseEarlier(Number($event.detail.value))">
            <view class="caption">{{ adjacent ? '上次' : '较早' }}</view>
            <view class="date">
              <text>{{ dates[previousIndex] }}</text>
              <view v-if="earlierDates.length > 1" class="arrow" />
            </view>
          </picker>
          <view class="to" />
          <picker class="date-picker later" :range="laterDates" :value="currentIndex"
            :disabled="laterDates.length < 2" @change="chooseLater(Number($event.detail.value))">
            <view class="caption">本次</view>
            <view class="date">
              <text>{{ dates[currentIndex] }}</text>
              <view v-if="laterDates.length > 1" class="arrow" />
            </view>
          </picker>
        </view>

        <view class="card comparison">
          <view class="title">未来 3 年发病概率</view>
          <view v-for="(row, i) in rows" :key="row.name" class="row">
            <view class="heading">
              <image class="icon" :class="'organ-' + i" :src="riskIcons[i]" mode="aspectFit" />
              <text class="name">{{ row.name }}</text>
              <text class="delta" :class="row.direction">{{ row.label }}</text>
            </view>
            <view class="values">
              <text class="before">{{ row.before }}%</text>
              <view class="to" />
              <text class="after" :style="{ color: riskColors[i] }">{{ row.after }}%</text>
            </view>
          </view>
          <button v-if="diseases.length > 3" class="more" :aria-expanded="showAll" @click="showAll = !showAll">
            <text>{{ showAll ? '收起' : '查看全部 ' + diseases.length + ' 项' }}</text>
            <view class="arrow" :class="{ up: showAll }" />
          </button>
        </view>

        <view class="interpretation">
          <image class="assistant" src="/static/icons/yi-sprout.svg" mode="aspectFit" />
          <view class="insight" aria-live="polite">
            <view class="heading">小亦 AI 解读</view>
            <view>{{ summary }}</view>
          </view>
        </view>
        <view class="notice">预测结果仅供参考，不能用于诊断。</view>
      </view>
    </scroll-view>

    <view class="actions">
      <button class="download" @click="downloadComparison(current, previous)">下载 PDF</button>
      <button class="follow" @click="askAboutComparison(current.id, previous.id)">继续问小亦 AI</button>
    </view>
  </PageShell>
</template>

<style scoped lang="scss">
@import './report.scss';
.identity { padding-bottom: 20rpx; }
.owner { font-size: 42rpx; font-weight: 680; }
.identity .caption { margin-left: auto; }
.dates { display: flex; gap: 12rpx; align-items: center; padding: 0 34rpx; }
.date-picker { display: block; flex: 1; min-width: 0; padding: 21rpx 0 26rpx; }
.date-picker .caption { font-size: 31rpx; font-weight: 560; }
.date {
  display: flex; align-items: center; font-size: 36rpx; font-weight: 660; line-height: 1.28;
  margin-top: 5rpx;
  text { max-width: 100%; word-break: keep-all; }
  .arrow { border-color: #253532; }
}
.dates .to { margin: 0 42rpx 0 0; color: #52d5b6; }
.to {
  flex: none; position: relative; width: 38rpx; height: 5rpx;
  background: currentColor; border-radius: 6rpx;
  &::after {
    position: absolute; right: 0; top: 50%; width: 16rpx; height: 16rpx;
    content: ''; transform: translateY(-50%) rotate(-45deg);
    border: solid currentColor; border-width: 0 5rpx 5rpx 0; border-radius: 2rpx;
  }
}
.comparison { padding: 24rpx 30rpx 0; margin-top: 22rpx; }
.comparison .title { margin-bottom: 9rpx; }
.row { padding: 20rpx 4rpx 17rpx; border-bottom: 1px solid #e2e9eb; }
.comparison .heading { gap: 17rpx; }
.icon {
  flex: none; width: 78rpx; height: 78rpx;
  border-radius: 20rpx; padding: 9rpx; box-sizing: border-box;
  &.organ-0, &.organ-1, &.organ-5 { background: #ffeaec; }
  &.organ-2 { background: #e3f2ff; }
  &.organ-3 { background: #fff4de; }
  &.organ-4 { background: #f2eaff; }
}
.name { font-size: 37rpx; font-weight: 660; }
.delta {
  flex: none; min-width: 116rpx; padding: 6rpx 16rpx; border-radius: 14rpx;
  margin-left: auto; text-align: center; font-size: 27rpx; font-weight: 600;
  &.flat { background: #eaf0f4; color: #535f6b; }
  &.down { background: #d5f9ed; color: #006a50; }
  &.up { background: #fff0e7; color: #af5001; }
}
.values {
  display: flex; align-items: center; padding-left: 95rpx; margin-top: 3rpx;
  font-variant-numeric: tabular-nums; color: #606b74; font-weight: 700; line-height: 1.15;
  .to { margin-right: 58rpx; }
}
.before { width: 166rpx; font-size: 60rpx; }
.after { font-size: 76rpx; }
.more {
  display: flex; align-items: center; justify-content: center; width: 100%;
  line-height: 73rpx; color: #007865; font-size: 27rpx; font-weight: 560;
  .arrow { border-color: currentColor; border-width: 0 3rpx 3rpx 0; }
}
.interpretation {
  display: flex; gap: 19rpx; align-items: center;
  margin-top: 22rpx; padding: 24rpx 22rpx;
  background: linear-gradient(120deg, #e2f9f2, #d6f9f1); border-radius: 28rpx;
}
.assistant { flex: none; width: 113rpx; height: 107rpx; }
.insight {
  flex: 1; border-left: 2rpx solid #b1dcd7; padding-left: 24rpx;
  font-size: 29rpx; line-height: 1.5;
  .heading { font-size: 33rpx; font-weight: 660; margin-bottom: 6rpx; }
}
</style>
