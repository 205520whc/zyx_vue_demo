<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import PageShell from '@/components/PageShell.vue'
import BottomTabs from '@/components/BottomTabs.vue'
import { useAgentStore } from '@/stores/agent'
import { diseases, useHealthStore } from '@/stores/health'
import { wearableFor } from '@/stores/wearables'
import { openConversation, openPage, openRiskHistory, openRiskReport } from '@/utils/navigation'
import { changeLabel, reportDate, riskColors } from '@/utils/risks'
import TodayReadings from '@/components/TodayReadings.vue'
import RiskSheet from '@/components/RiskSheet.vue'

const store = useHealthStore()
const agent = useAgentStore()
const latest = computed(() => agent.reports[0])
const selected = ref<number | null>(null)
watch(() => latest.value.id, () => { selected.value = null })
const scores = computed(() => diseases.slice(0, 3).map((name, i) => {
  const value = latest.value.member.risks[i]
  const previous = agent.reports[1]?.member.risks[i]
  return {
    name, value, color: riskColors[i], change: changeLabel(value, previous, true),
    direction: previous == null || previous === value ? 'flat' : value < previous ? 'down' : 'up',
  }
}))
const predictionAction = computed(() => agent.active?.job ? '查看预测进度'
  : agent.active?.draft ? '继续填写预测资料' : '开始新的 AI 预测')
const showMessages = ref(false)
const scrollTarget = ref('')
const data = computed(() => wearableFor(store.member.id))
async function toTop() {
  scrollTarget.value = ''
  await nextTick()
  scrollTarget.value = 'family'
}
function messages() {
  store.markRead()
  showMessages.value = true
}
function readMessage(page: 'metrics' | 'risk' | 'chat') {
  showMessages.value = false
  if (page === 'chat') openConversation('tasks')
  else if (page === 'risk') openRiskReport(latest.value.id)
  else openPage(page)
}
</script>

<template>
  <PageShell title="正亦歆" mode="home" @notifications="messages">
    <scroll-view class="home-feed" :scroll-into-view="scrollTarget" scroll-with-animation scroll-y :show-scrollbar="false">
      <view id="family" class="feed">
        <view class="members">
          <button v-for="m in store.members" :key="m.id" class="chip" :class="{ selected: store.member.id === m.id, long: m.label.length > 2 }"
            :aria-pressed="store.member.id === m.id" @click="store.selectMember(m.id)">
            <image class="portrait" :src="'/static/art/' + m.id + '.png'" />
            <text>{{ m.label }}</text>
          </button>
        </view>

        <view class="archive">
          <view class="archive-copy">
            <view class="headline" :class="{ compact: store.owner.length > 3 }">{{ store.owner }}的健康档案</view>
            <view class="info">{{ store.member.age }}岁 · {{ store.member.reportCount }} 份体检报告</view>
            <button class="manage" @click="openPage('archive')">
              <image src="/static/icons/file-folder.svg" mode="aspectFit" />
              管理健康档案<view class="chevron" />
            </button>
          </view>
          <image class="folder" src="/static/art/folder.png" mode="aspectFit" />
        </view>

        <view class="card risks">
          <view class="card-heading">
            <text>最新风险评估</text>
            <button class="details history" @click="openRiskHistory()">历史报告<view class="chevron" /></button>
          </view>
          <view class="subtitle">{{ reportDate(latest.created) }} · 未来 3 年发病概率 · 示例</view>
          <view class="scores">
            <button v-for="(item, i) in scores" :key="item.name" class="score" @click="selected = i"
              :aria-label="item.name + ' ' + item.value + '%，查看风险解读'">
              <view class="amount" :style="{ color: item.color }">{{ item.value }}<text>%</text></view>
              <view class="disease">{{ item.name }}<view class="chevron" /></view>
              <view class="change" :class="item.direction">{{ item.change }}</view>
            </button>
          </view>
          <view class="risk-actions">
            <button class="full-report" @click="openRiskReport(latest.id)">完整报告</button>
            <button class="predict" @click="openConversation('predict')">{{ predictionAction }}</button>
          </view>
        </view>

        <view class="card health">
          <button class="card-heading" aria-label="今日健康数据详情" @click="openPage('metrics')">
            <text>今日健康数据</text>
            <view class="details">详情<view class="chevron" /></view>
          </button>
          <TodayReadings with-source />
        </view>
      </view>
    </scroll-view>
    <BottomTabs current="home" @reselect="toTop" />
    <RiskSheet v-if="selected !== null" :report="latest" :disease="selected" @close="selected = null" />

    <view v-if="showMessages" class="veil" @click="showMessages = false">
      <view class="messages" @click.stop>
        <view class="card-heading">
          <text>{{ store.owner }}的健康消息</text>
          <button class="close" aria-label="关闭" @click="showMessages = false">
            <uni-icons type="closeempty" color="#586b68" size="21" />
          </button>
        </view>
        <button class="notice" @click="readMessage('metrics')">
          <image src="/static/icons/sleep.svg" />
          <view>
            <text>今日数据已同步</text>
            <view class="summary">昨晚睡眠 {{ Math.floor(data.sleep / 60) }} 时 {{ data.sleep % 60 }} 分，查看近 7 天变化</view>
          </view>
        </button>
        <button class="notice" @click="readMessage('risk')">
          <image src="/static/icons/analysis.svg" />
          <view>
            <text>风险报告可查看</text>
            <view class="summary">查看各项慢病风险示例和小亦 AI 的解读</view>
          </view>
        </button>
        <button class="notice" @click="readMessage('chat')">
          <image src="/static/icons/tasks.svg" />
          <view>
            <text>今日健康任务</text>
            <view class="summary">在小亦 AI 中查看清单和更新打卡进度</view>
          </view>
        </button>
      </view>
    </view>
  </PageShell>
</template>

<style scoped lang="scss">
$teal: #008d78;
.home-feed { flex: 1; min-height: 0; height: 0; }
.feed {
  --room: 0px;
  padding: 0 23rpx 25rpx;
  /* #ifdef H5 */
  /* Share available vertical space across the cards, keeping type and touch targets legible. */
  @supports (height: 100dvh) {
    --room: clamp(-17rpx, 10dvh - 158rpx - (env(safe-area-inset-top, 0px) + var(--safe-bottom)) / 10, 11rpx);
  }
  /* #endif */
}
.members {
  display: flex;
  justify-content: space-between;
  margin: 3rpx 0 calc(24rpx + var(--room) / 2);
}
.chip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 94rpx;
  width: 31.8%;
  gap: 17rpx;
  font-size: 35rpx;
  font-weight: 650;
  line-height: 1.2;
  border-radius: 60rpx;
  border: 4rpx solid transparent;
  &.selected { border-color: #009d81; background: rgba(255,255,255,.76); }
  &.long { gap: 5rpx; font-size: 26rpx; }
  &.long .portrait { width: 66rpx; height: 66rpx; }
}
.portrait { width: 77rpx; height: 77rpx; border-radius: 50%; }
.archive {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx 0 45rpx;
  min-height: calc(235rpx + 2 * var(--room));
  background:
    radial-gradient(ellipse at 74% 111%, #78dfc0 0%, transparent 53%),
    radial-gradient(ellipse at 20% 75%, #039d87 0%, transparent 60%),
    linear-gradient(100deg,#2bb7a4, #1bac93 45%, #60d2b0);
  box-shadow: 0 9rpx 22rpx #28847423;
  border-radius: 34rpx;
  color: #fff;
  overflow: hidden;
}
.headline { font-size: 44rpx; line-height: 60rpx; font-weight: 700; white-space: nowrap; }
.headline.compact { font-size: 36rpx; }
.info { font-size: 30rpx; line-height: 47rpx; font-weight: 500; margin-top: 1rpx; }
.manage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-top: calc(14rpx + var(--room) / 2);
  width: 340rpx;
  height: 70rpx;
  border-radius: 46rpx;
  background: linear-gradient(#fff,#f5fffb);
  box-shadow: 0 5rpx 12rpx #084c4530;
  color: #112b26;
  font-weight: 650;
  font-size: 32rpx;
  image { width: 40rpx; height: 38rpx; }
  .chevron { margin: 0 6rpx 0 0; width: 18rpx; height: 18rpx; }
}
.folder {
  flex: none;
  width: 220rpx;
  height: calc(222rpx + 2 * var(--room));
  margin-top: 10rpx;
  filter: drop-shadow(0 11rpx 7rpx #025e4b48);
}
.card {
  background: #fff;
  padding: calc(20rpx + var(--room) / 2) 28rpx calc(24rpx + var(--room) / 2);
  margin-top: calc(23rpx + var(--room) / 2);
  border-radius: 34rpx;
  box-shadow: 0 8rpx 25rpx rgba(28,76,76,.085), 0 1rpx 6rpx rgba(28,76,76,.035);
}
.card-heading {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  height: 56rpx;
  font-size: 39rpx;
  font-weight: 690;
  line-height: 1.2;
}
.risks .card-heading, .subtitle { padding-left: 10rpx; }
.history { height: 72rpx; padding-left: 20rpx; }
.details {
  display: flex;
  align-items: center;
  color: $teal;
  font-size: 32rpx;
  font-weight: 600;
}
.chevron { width: 20rpx; height: 20rpx; margin: 0 4rpx 0 10rpx; border: solid $teal; border-width: 4rpx 4rpx 0 0; transform: rotate(45deg); }
.subtitle { margin-top: 6rpx; font-size: 28rpx; line-height: 42rpx; color: #5b6670; }
.scores {
  display: flex;
  align-items: center;
  margin: calc(22rpx + var(--room)) -17rpx calc(28rpx + var(--room));
}
.score {
  flex: 1;
  position: relative;
  & + &::before { content: ''; position: absolute; left: 0; top: 6%; height: 94%; width: 1px; background: #d9e0e6; }
}
.amount {
  font-weight: 730;
  font-size: 63rpx;
  line-height: 73rpx;
  letter-spacing: -2rpx;
  text { font-size: 48rpx; }
}
.disease {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 33rpx;
  line-height: 45rpx;
  font-weight: 590;
  .chevron { width: 15rpx; height: 15rpx; border-width: 4rpx 4rpx 0 0; margin-left: 7rpx; }
}
.change {
  margin: 12rpx 12rpx 0;
  border-radius: 13rpx;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 47rpx;
  white-space: nowrap;
  color: #546470;
  background: #ecf1f5;
  &.down { color: #007956; background: #ddf9ec; }
  &.up { color: #b74922; background: #fff0e7; }
}
.risk-actions {
  display: flex;
  gap: 18rpx;
  button {
    height: 85rpx;
    line-height: 81rpx;
    font-size: 33rpx;
    font-weight: 650;
    border-radius: 21rpx;
  }
  .full-report { width: 35%; border: 2rpx solid $teal; color: #007f6b; }
  .predict { flex: 1; background: linear-gradient(103deg,#00a288,#009681 70%,#008675); color: #fff; }
}
.health { padding-bottom: calc(34rpx + var(--room)); }
.veil {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: flex-end;
  background: rgba(15,39,40,.36);
}
.messages {
  width: 100%;
  max-height: 92%;
  overflow-y: auto;
  background: #fff;
  padding: 24rpx 36rpx calc(26rpx + var(--safe-bottom));
  border-radius: 36rpx 36rpx 0 0;
}
.close { width: 60rpx; line-height: 60rpx; }
.notice {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 30rpx 0;
  border-bottom: 1px solid #e3eeeb;
  text-align: left;
  font-weight: 600;
  font-size: 31rpx;
  image { width: 50rpx; height: 50rpx; }
}
.summary { font-size: 26rpx; font-weight: 400; color: #5a686d; margin-top: 6rpx; }
</style>
