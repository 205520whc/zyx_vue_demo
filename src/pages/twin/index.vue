<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { onLoad, onReady, onResize, onHide, onShow } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import BottomTabs from '@/components/BottomTabs.vue'
import FamilySwitch from '@/components/FamilySwitch.vue'
import { useAgentStore } from '@/stores/agent'
import { useHealthStore, diseases } from '@/stores/health'
import { openRiskReport, takeRiskTarget } from '@/utils/navigation'
import { reportLabel } from '@/utils/risks'
import { layoutFor } from './layout'
import OrganMotion from './OrganMotion.vue'
import AssessmentTimeline from './AssessmentTimeline.vue'

const health = useHealthStore()
const agent = useAgentStore()
const owner = computed(() => health.member.id)
// The default view follows newly completed predictions. Explicit historical
// selections are tied to a report ID, even when several share the same date.
const reportId = ref('')
const selected = computed(() => agent.findReport(reportId.value) ?? agent.reports[0])
const caption = computed(() => reportLabel(selected.value, agent.reports)
  + (selected.value.id === agent.reports[0].id ? ' · 最新报告' : ' · 历史报告') + ' · 示例数据')
onLoad(options => { reportId.value = options?.report ?? '' })
const portrait = computed(() => '/static/twins/' + owner.value + '.webp')
const page = getCurrentInstance()!
const size = ref({ width: 0, height: 0 })
const layout = computed(() => layoutFor(owner.value, size.value.width, size.value.height))
const state = ref<'loading' | 'scanning' | 'ready' | 'error'>('loading')
const scanning = computed(() => state.value === 'scanning')
const action = computed(() => scanning.value ? '跳过动画' : state.value === 'error' ? '重新加载' : '重新扫描')
const retry = ref(0)
const duration = 2700
let timeout: ReturnType<typeof setTimeout> | undefined
const visible = ref(true)
const reduced = ref(false)
// #ifdef H5
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
reduced.value = preference.matches
function updatePreference() {
  reduced.value = preference.matches
  if (reduced.value) finish()
}
preference.addEventListener?.('change', updatePreference)
// #endif

function measure() {
  uni.createSelectorQuery().in(page.proxy!).select('.twin-stage').boundingClientRect(rect => {
    if (!rect || Array.isArray(rect) || !rect.width || !rect.height) return
    size.value = { width: rect.width, height: rect.height }
  }).exec()
}
onReady(measure)
onResize(() => nextTick(measure))
function finish() {
  clearTimeout(timeout)
  if (scanning.value) state.value = 'ready'
}
function scan() {
  clearTimeout(timeout)
  if (reduced.value) {
    state.value = 'ready'
    return
  }
  state.value = 'scanning'
  // Fallback for platforms which suspend CSS animation events.
  timeout = setTimeout(finish, duration + 160)
}
function activate() {
  if (scanning.value) return finish()
  if (state.value === 'error') {
    state.value = 'loading'
    retry.value++
  } else if (state.value === 'ready') {
    if (reduced.value) uni.showToast({ title: '已按系统设置减少动态效果', icon: 'none' })
    else scan()
  }
}
function loaded(event: Event, ok: boolean) {
  const id = (event.currentTarget as HTMLElement | null)?.dataset?.owner
  if (id && id !== owner.value) return
  if (ok) scan()
  else state.value = 'error'
}
watch(owner, () => {
  finish()
  reportId.value = ''
  state.value = 'loading'
}, { flush: 'sync' })
onShow(() => {
  const target = takeRiskTarget('twin')
  if (target) reportId.value = target.report ?? ''
  visible.value = true
})
onHide(() => {
  visible.value = false
  finish()
})
onBeforeUnmount(() => {
  clearTimeout(timeout)
  // #ifdef H5
  preference.removeEventListener?.('change', updatePreference)
  // #endif
})
function report(index?: number) {
  finish()
  openRiskReport(selected.value.id, index)
}
</script>

<template>
  <PageShell mode="twin" title="数字孪生" :action-label="action" @action="activate">
    <view class="members"><FamilySwitch compact /></view>
    <scroll-view scroll-y class="twin-scroll" :show-scrollbar="false">
      <view class="twin-poster">
        <view class="heading">
          <view class="headline">未来 3 年发病概率</view>
          <view class="caption">{{ caption }}</view>
          <!-- #ifdef MP-WEIXIN -->
          <button class="mp-action" @click="activate">{{ action }}</button>
          <!-- #endif -->
        </view>
        <view class="twin-stage" :class="[state, { compact: size.height < size.width * 1.16 }]" :style="'--duration:' + duration + 'ms'">
          <view class="ambient" />
          <view class="stars" aria-hidden="true">
            <view v-for="n in 16" :key="n" class="star" />
          </view>
          <template v-if="size.width">
            <view class="platform" :style="layout.ground">
              <view class="ring" /><view class="ring middle" /><view class="ring inner" />
              <view v-if="scanning" class="ring ripple" />
            </view>
            <view class="figure" :style="layout.figure">
              <image :key="owner + retry" class="portrait" :src="portrait" mode="scaleToFill" webp
                :data-owner="owner" :aria-label="health.member.label + '的数字孪生示意图'"
                @load="loaded($event, true)" @error="loaded($event, false)" />
              <template v-if="scanning">
                <view class="revealed" aria-hidden="true">
                  <image class="portrait" :src="portrait" mode="scaleToFill" webp />
                </view>
                <view class="scanner" aria-hidden="true" @animationend.self="finish">
                  <view class="curtain" />
                  <view class="plane" />
                  <view class="beam" />
                </view>
              </template>
              <OrganMotion v-if="state === 'ready' && visible && !reduced" :key="owner" :owner="owner" />
            </view>
            <view v-if="state === 'error'" class="error">
              <text>孪生形象未能加载</text>
              <button @click="activate">重新加载</button>
            </view>
            <template v-if="state === 'ready' || scanning">
              <view v-for="(pin, i) in layout.pins" :key="i" :class="['label', 'disease-' + i]">
                <view v-for="(line, j) in pin.lines" :key="j" class="lead" :style="line"><view /></view>
                <button class="anchor" :style="pin.point" :aria-label="'查看' + diseases[i] + '解读'" @click="report(i)">
                  <view class="point" />
                </button>
                <button class="risk" :style="pin.card" :aria-label="diseases[i] + ' ' + selected.member.risks[i] + '%，查看解读'" @click="report(i)">
                  <text class="disease">{{ diseases[i] }}</text>
                  <view class="probability">{{ selected.member.risks[i] }}<text>%</text></view>
                </button>
              </view>
            </template>
          </template>
        </view>
        <AssessmentTimeline :key="owner" :selected="selected.id" @select="reportId = $event" @report="report()" />
      </view>
    </scroll-view>
    <BottomTabs current="twin" @reselect="activate" />
  </PageShell>
</template>

<style scoped lang="scss">
.members { flex: none; padding: 0 29rpx; }
.twin-scroll { flex: 1; min-height: 0; height: 0; }
.twin-poster {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 1020rpx;
}
.heading { position: relative; flex: none; padding: 12rpx 0 0; text-align: center; }
.headline { font-size: 51rpx; font-weight: 740; line-height: 1.25; }
.caption { font-size: 28rpx; line-height: 1.55; margin-top: 4rpx; color: #456965; }
.mp-action {
  position: absolute; right: 16rpx; top: 12rpx;
  font-size: 26rpx; font-weight: 600; color: #00715f; padding: 12rpx;
}
.twin-stage {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: hidden;
  isolation: isolate;
}
.ambient {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 45% 55% at 50% 50%, #64e8db6b, transparent),
    radial-gradient(ellipse 61% 13% at 50% 95%, #36d9c5a6, transparent);
}
.stars { position: absolute; inset: 0; }
.star {
  position: absolute; width: 5rpx; height: 5rpx; border-radius: 50%;
  background: #fff; box-shadow: 0 0 8rpx white;
  @for $i from 1 through 16 {
    &:nth-child(#{$i}) {
      left: (6 + ($i * 41 % 88)) * 1%;
      top: (3 + ($i * 37 % 83)) * 1%;
      opacity: .45 + ($i % 5) * .13;
    }
  }
}
.platform {
  position: absolute; width: 92%; height: 12%; transform: translate(-50%, -50%);
  background: radial-gradient(ellipse, #138575ab 5%, #77f4d5ac 48%, transparent 70%);
}
.ring {
  position: absolute; inset: 0; border-radius: 50%;
  border: 2rpx solid #ffffffc9; box-shadow: 0 0 14rpx #b2fff9, inset 0 0 16rpx #a1fff4;
}
.middle { inset: 8% 6%; }
.inner {
  inset: 16%; border: 5rpx solid white;
  box-shadow: 0 0 18rpx #f4fff8, inset 0 0 18rpx #effff9;
}
.figure { position: absolute; }
.portrait, .revealed { width: 100%; height: 100%; position: absolute; left: 0; top: 0; }
.portrait { filter: drop-shadow(0 8rpx 16rpx #058a7433); }
.error {
  position: absolute; left: 0; top: 42%; width: 100%;
  text-align: center; color: #40625f;
  button { font-size: 32rpx; color: #00846e; font-weight: 650; padding: 16rpx; }
}
.label { --hue: #f8780c; --delay: 830ms; }
.disease-1 { --hue: #009870; --delay: 985ms; }
.disease-2 { --hue: #167afa; --delay: 1140ms; }
.risk {
  display: flex; position: absolute; align-items: center; justify-content: center; flex-direction: column;
  border-radius: 31rpx; color: #111b1c; background: #fffffff7;
  box-shadow: 0 8rpx 20rpx #16695824, 0 2rpx 6rpx #146c5c10;
  overflow: visible;
}
.disease { font-size: 34rpx; line-height: 1.2; font-weight: 680; }
.probability {
  font-size: 60rpx; font-weight: 740; color: var(--hue); line-height: 1.1;
  text { font-size: 43rpx; margin-left: 2rpx; }
}
.compact {
  .disease { font-size: 30rpx; }
  .probability {
    font-size: 48rpx;
    text { font-size: 36rpx; }
  }
}
.lead {
  position: absolute; height: 0; transform-origin: left center; pointer-events: none;
  view {
    position: absolute; width: 100%; height: 4rpx; top: -2rpx;
    background: var(--hue); border-radius: 5rpx; box-shadow: 0 0 0 1px #fffffff2;
    transform-origin: left center;
  }
}
.anchor {
  display: flex; justify-content: center; align-items: center; position: absolute;
  width: 70rpx; height: 44rpx; transform: translate(-50%, -50%); overflow: visible;
  .point {
    width: 21rpx; height: 21rpx; border-radius: 50%; background: var(--hue);
    border: 4rpx solid white; box-shadow: 0 0 7rpx #0002;
  }
}
@import './scan.scss';
</style>
