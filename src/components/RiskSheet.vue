<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useAgentStore, type Prediction } from '@/stores/agent'
import { diseases, useHealthStore } from '@/stores/health'
import { askAboutRisk, openRiskReport } from '@/utils/navigation'
import { changeLabel, reportLabel, riskColors, riskIcons, riskPopulation } from '@/utils/risks'
import RiskTrend from './RiskTrend.vue'

const props = defineProps<{ report: Prediction; disease: number; inReport?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const health = useHealthStore()
const agent = useAgentStore()
const name = computed(() => diseases[props.disease])
const value = computed(() => props.report.member.risks[props.disease])

// A past prediction must not include findings made after that report.
const history = computed(() => {
  const index = agent.reports.findIndex(item => item.id === props.report.id)
  return index < 0 ? [props.report] : agent.reports.slice(index)
})
const previous = computed(() => history.value[1]?.member.risks[props.disease])
const population = computed(() => riskPopulation(value.value))
const groups = ref(1)
const people = computed(() => groups.value * population.value)
const count = computed(() => Math.round(people.value * value.value / 100))
const expanded = ref(false)

watch(() => health.member.id, () => emit('close'))
// #ifdef H5
function dismiss(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', dismiss))
onBeforeUnmount(() => window.removeEventListener('keydown', dismiss))
// #endif

function openReport() {
  emit('close')
  if (!props.inReport) openRiskReport(props.report.id)
}
function ask() {
  emit('close')
  askAboutRisk(props.report.id, props.disease)
}
</script>

<template>
  <view class="risk-mask" @click="emit('close')">
    <view class="risk-sheet" role="dialog" aria-modal="true" :aria-label="name + '风险解读'" @click.stop>
      <view class="handle" />
      <view class="heading">
        <image class="organ" :src="riskIcons[disease]" mode="aspectFit" />
        <view>
          <view class="title">{{ name }}风险解读</view>
          <view class="subtitle">{{ health.member.label }} · {{ reportLabel(report, agent.reports) }} · 示例数据</view>
        </view>
        <button class="close" aria-label="关闭解读" @click="emit('close')">
          <uni-icons type="closeempty" size="24" color="#63717a" />
        </button>
      </view>
      <view class="sheet-content">
        <view class="summary">
          <view>
            <view class="probability" :style="{ color: riskColors[disease] }">{{ value }}<text>%</text></view>
            <view class="subtitle">未来 3 年发病概率</view>
          </view>
          <view class="difference">
            <view v-if="previous == null" class="delta">首次评估</view>
            <view v-else class="delta" :class="{ up: value > previous, down: value < previous }">
              较上次{{ changeLabel(value, previous) }}
            </view>
          </view>
        </view>
        <RiskTrend :reports="history" :disease="disease" />
        <view class="interpretation">
          <image class="assistant" src="/static/icons/yi-sprout.svg" mode="aspectFit" />
          <view class="explanation">
            <view class="section-head">
              <text>小亦 AI 解读</text>
              <button class="switch" :aria-expanded="expanded" @click="expanded = !expanded">
                {{ expanded ? '收起' : '换算人数' }}
              </button>
            </view>
            <view class="quote">每 {{ people }} 位情况相似的人中，预计约 <text class="highlight">{{ count }} 位</text>会在未来 3 年内患{{ name }}。</view>
            <view v-if="expanded" class="simulation">
              <slider :min="1" :max="10" :step="1" :value="groups" :block-size="18" active-color="#008e7c"
                block-color="#008e7c" background-color="#c6e3de" aria-label="调整示例总人数"
                @changing="groups = $event.detail.value" @change="groups = $event.detail.value" />
              <view class="range"><text>{{ population }} 人</text><text>{{ population * 10 }} 人</text></view>
            </view>
          </view>
        </view>
        <view class="notice">示例数据仅供参考，不能用于诊断。</view>
      </view>
      <view class="actions">
        <button class="report" @click="openReport">{{ inReport ? '返回报告' : '查看完整报告' }}</button>
        <button class="ask" @click="ask">继续问小亦 AI</button>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
$teal: #008b73;
.risk-mask {
  position: absolute; inset: 0; z-index: 20;
  display: flex; align-items: flex-end;
  background: rgba(20, 34, 32, .44);
}
.risk-sheet {
  width: 100%;
  max-height: calc(96% - env(safe-area-inset-top, 0px));
  display: flex; flex-direction: column; overflow: hidden;
  border-radius: 42rpx 42rpx 0 0;
  background: #fff; color: #111b1a;
  animation: lift .2s ease-out;
}
@keyframes lift { from { transform: translateY(20%); opacity: .4; } }
.handle { flex: none; width: 85rpx; height: 8rpx; margin: 24rpx auto 36rpx; border-radius: 8rpx; background: #d1dbdf; }
.heading {
  flex: none; display: flex; align-items: center; gap: 16rpx;
  padding: 0 32rpx 20rpx;
}
.organ { flex: none; width: 83rpx; height: 83rpx; }
.title { font-size: 41rpx; font-weight: 690; line-height: 1.3; }
.subtitle { margin-top: 6rpx; font-size: 28rpx; line-height: 1.4; color: #586678; }
.close {
  display: flex; align-items: center; justify-content: center;
  flex: none; width: 72rpx; height: 72rpx; margin-left: auto; align-self: flex-start;
}
.sheet-content {
  flex: 0 1 auto; min-height: 0; overflow-y: auto;
  overscroll-behavior: contain; padding: 0 36rpx;
}
.summary {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14rpx 0 30rpx; margin-bottom: 22rpx;
  border-bottom: 1px solid #dce6eb;
}
.probability {
  font-size: 93rpx; font-weight: 740; line-height: 1.08; letter-spacing: -3rpx;
  text { font-size: 64rpx; }
}
.difference {
  display: flex; align-items: center; justify-content: flex-end;
  min-height: 100rpx; border-left: 1px solid #d7e2e8;
  width: 57%;
}
.delta {
  padding: 10rpx 16rpx; border-radius: 13rpx;
  background: #ecf1f5; color: #546470;
  font-size: 28rpx; font-weight: 620;
  &.up { color: #af421e; background: #fff0e7; }
  &.down { color: #006b52; background: #daf9eb; }
}
.interpretation {
  display: flex; align-items: flex-start; gap: 20rpx;
  padding: 21rpx 24rpx 24rpx; border-radius: 28rpx;
  background: linear-gradient(120deg, #e2f9f3, #def7f1);
}
.assistant { flex: none; width: 102rpx; height: 96rpx; margin-top: 19rpx; }
.explanation { flex: 1; min-width: 0; }
.section-head, .range { display: flex; align-items: center; justify-content: space-between; }
.section-head { font-size: 34rpx; font-weight: 650; }
.switch { padding: 10rpx 0 10rpx 12rpx; font-size: 26rpx; color: #007363; font-weight: 550; }
.quote { margin-top: 6rpx; font-size: 31rpx; line-height: 1.54; }
.highlight { color: #00745d; font-weight: 680; white-space: nowrap; }
.simulation { margin-top: 16rpx; border-top: 1px solid #b8e6db; padding-top: 10rpx; }
.simulation slider { margin: 20rpx 12rpx; }
.range { color: #4d6a63; font-size: 24rpx; }
.notice { text-align: center; margin: 24rpx 0 6rpx; font-size: 27rpx; color: #606e7a; }
.actions {
  flex: none; display: flex; gap: 22rpx;
  padding: 35rpx 30rpx calc(32rpx + var(--safe-bottom, 0px));
  button {
    flex: 1; border-radius: 20rpx; height: 96rpx; line-height: 92rpx;
    font-size: 33rpx; font-weight: 630; white-space: nowrap;
  }
}
.report { border: 2rpx solid $teal; color: #007f69; }
.ask { background: linear-gradient(105deg,#00a18a,#008775); color: #fff; }
</style>
