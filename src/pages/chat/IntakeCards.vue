<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Intake } from '@/stores/agent'
import { useHealthStore, type Assessment } from '@/stores/health'
import { openPage } from '@/utils/navigation'
import MeasurementEditor from '../predict/MeasurementEditor.vue'
import { questionsFor, type Measurements } from '../predict/questions'

const props = defineProps<{ draft: Intake }>()
const emit = defineEmits<{ change: [value: Intake]; submit: [value: Assessment]; layout: [] }>()
const store = useHealthStore()
const permission = ref(false)
const expanded = ref(false)
const editor = ref<'basic' | 'exam' | null>(null)

const self = computed(() => store.member.id === 'self')
const who = computed(() => self.value ? '您' : store.owner)
const healthRows = computed(() => [
  { label: '已确诊疾病', value: store.profile.conditions.join('、') },
  { label: '长期用药', value: store.profile.medications },
  { label: '过敏史', value: store.profile.allergies },
  { label: '家族病史', value: store.profile.familyHistory },
])
const missing = computed(() => healthRows.value.filter(row => !row.value.trim()).map(row => row.label).join('、'))
const offerProfile = computed(() => props.draft.step === 0 && !props.draft.skippedProfile && !!missing.value)
const questions = computed(() => questionsFor(who.value, props.draft.choices[0]))
const current = computed(() => questions.value[props.draft.step])
const answers = computed(() => questions.value.map(({ question }, i) => ({ question, answer: props.draft.choices[i] })))
const previous = computed(() => answers.value.slice(0, props.draft.step))
const selected = computed(() => props.draft.choices[props.draft.step])
const nextMissing = computed(() => questions.value.findIndex((q, i) =>
  i !== props.draft.step && !q.options.includes(props.draft.choices[i]),
))
const nextStep = computed(() => {
  if (props.draft.editing && props.draft.step + 1 < questions.value.length) return props.draft.step + 1
  return nextMissing.value < 0 ? questions.value.length : nextMissing.value
})
const smoking = computed(() => {
  const [habit, detail] = props.draft.choices
  if (habit === '以前吸，现在戒了') return detail === '暂时不清楚' ? '已戒烟，时间不详' : '已戒烟 ' + detail
  if (habit === '现在还吸') return detail === '暂时不清楚' ? '仍吸烟，数量不详' : '每天 ' + detail
  return habit
})

// Consent is local to this visit. A draft can be resumed, but consent cannot.
watch([() => props.draft, () => store.member.id, () => store.profile, () => store.reports], () => {
  permission.value = false
  editor.value = null
})
watch([() => props.draft.step, offerProfile], () => {
  expanded.value = false
  emit('layout')
}, { flush: 'post' })

function change(values: Partial<Intake>) {
  permission.value = false
  emit('change', { ...props.draft, ...values })
}

function choose(option: string) {
  const { step } = props.draft
  const choices = [...props.draft.choices]
  // Changing the smoking answer changes the following question.
  if (step === 0 && option !== choices[0]) choices[1] = ''
  choices[step] = option
  change({ choices })
}

function advance() {
  if (!current.value.options.includes(selected.value)) return
  change({ step: nextStep.value, editing: props.draft.editing && nextStep.value < questions.value.length })
}

function editProfile() {
  permission.value = false
  openPage('personal')
}

function saveFields(fields: Measurements) {
  editor.value = null
  change({ fields })
}

function submit() {
  if (!permission.value || nextMissing.value >= 0 || props.draft.step !== questions.value.length) return
  permission.value = false
  emit('submit', { ...props.draft.fields, answers: answers.value })
}
</script>

<template>
  <view class="intake">
    <view v-if="offerProfile" class="incoming">
      <image class="robot" src="/static/art/assistant.png" mode="aspectFit" />
      <view class="card question">
        <view class="question-text">要先补充{{ who }}的档案吗？</view>
        <view>档案里还没填写{{ missing }}。不确定的话，可以先跳过。</view>
        <button class="primary" @click="editProfile">去补充</button>
        <button class="skip" @click="change({ skippedProfile: true })">暂时跳过</button>
      </view>
    </view>

    <template v-else-if="current">
      <button class="card progress" :aria-expanded="expanded" aria-label="查看已带入的档案" @click="expanded = !expanded">
        <image src="/static/icons/yi-predict.svg" mode="aspectFit" />
        <view class="progress-main">
          <view class="progress-label">
            <text>{{ store.owner }}的慢病预测</text>
            <text>生活习惯 {{ draft.step + 1 }}/{{ questions.length }}</text>
          </view>
          <view class="track">
            <view class="fill" :style="{ width: (draft.step + 1) / questions.length * 100 + '%' }" />
          </view>
        </view>
      </button>
      <view v-if="expanded" class="card preview">
        <view class="heading">
          <text>{{ store.profile.gender }} · {{ store.member.age }} 岁</text>
          <button class="edit" @click="editProfile">编辑个人信息</button>
        </view>
        <view v-for="row in healthRows" :key="row.label" class="value">
          <text>{{ row.label }}</text><text>{{ row.value || '未填写' }}</text>
        </view>
        <view class="report-summary">
          <view>历史体检 · {{ store.member.date }}</view>
          <view>身高 {{ store.member.height }} cm · 体重 {{ store.member.weight }} kg</view>
          <view>血压 {{ store.member.pressure }} mmHg</view>
          <view>空腹血糖 {{ store.member.glucose }} mmol/L</view>
          <view>甘油三酯 {{ store.member.tg }} mmol/L</view>
          <view>糖化血红蛋白 {{ store.member.a1c }}%</view>
        </view>
        <button class="primary" @click="expanded = false">继续问答</button>
      </view>
      <template v-else>
        <view v-if="draft.step === 0" class="incoming">
          <image class="robot" src="/static/art/assistant.png" mode="aspectFit" />
          <view class="card bubble">{{ draft.editing ? '已带入之前的回答，可以逐项修改。' : '已读取' + who + '的档案，还需要补充 ' + questions.length + ' 个问题。不确定的可以选“暂时不清楚”。' }}</view>
        </view>
        <view v-for="(item, i) in previous" :key="item.question" class="pair">
          <view class="incoming">
            <image class="robot" src="/static/art/assistant.png" mode="aspectFit" />
            <view class="card bubble"><text v-if="!i && !draft.editing">已读取{{ who }}的档案，还需要补充 {{ questions.length }} 个问题。</text>{{ item.question }}</view>
          </view>
          <button class="reply" :aria-label="'修改回答，' + item.answer" @click="change({ step: i })">
            {{ item.answer }}
            <image src="/static/icons/edit.svg" />
          </button>
        </view>
        <view class="incoming">
          <image class="robot" src="/static/art/assistant.png" mode="aspectFit" />
          <view class="card question">
            <view class="question-text">{{ current.question }}</view>
            <button v-for="option in current.options" :key="option" class="option"
              :class="{ chosen: selected === option }" :aria-pressed="selected === option" @click="choose(option)">
              <view class="radio" :class="{ checked: selected === option }" />
              <text>{{ option }}</text>
            </button>
            <button class="primary" :disabled="!selected" @click="advance">
              {{ nextStep === questions.length ? '核对资料' : '下一题' }}
            </button>
          </view>
        </view>
      </template>
    </template>

    <template v-else>
      <view class="incoming">
        <image class="robot" src="/static/art/assistant.png" mode="aspectFit" />
        <view class="card bubble">资料已整理好，请核对{{ who }}的信息。</view>
      </view>
      <view class="card review">
        <view class="group">
          <view class="heading">
            <image src="/static/icons/person-active.svg" />
            <text>基本信息</text>
            <button class="edit" aria-label="修改身高和体重" @click="editor = 'basic'">修改</button>
          </view>
          <button class="value" aria-label="编辑个人信息" @click="editProfile">
            <text>性别与年龄</text><text>{{ store.profile.gender }} · {{ store.member.age }} 岁</text><view class="arrow" />
          </button>
          <button class="value" @click="editor = 'basic'">
            <text>身高与体重</text><text>{{ draft.fields.height }} cm / {{ draft.fields.weight }} kg</text>
          </button>
        </view>
        <view class="group">
          <view class="heading">
            <view class="kit"><view /></view>
            <text>历史体检</text>
            <text class="date">{{ draft.fields.date }}</text>
            <button class="edit" aria-label="修改体检数据" @click="editor = 'exam'">更新</button>
          </view>
          <view class="value"><text>血压</text><text>{{ draft.fields.pressure }} mmHg</text></view>
          <view class="value"><text>空腹血糖</text><text>{{ draft.fields.glucose }} mmol/L</text></view>
        </view>
        <view class="group">
          <view class="heading">
            <image src="/static/icons/steps.svg" />
            <text>生活习惯</text>
            <button class="edit" aria-label="修改生活习惯" @click="change({ step: 0, editing: true })">修改</button>
          </view>
          <button class="value" @click="change({ step: 0, editing: true })">
            <text>吸烟情况</text><text>{{ smoking }}</text>
          </button>
          <button v-if="questions[1].label === '二手烟接触'" class="value" @click="change({ step: 1, editing: true })">
            <text>二手烟接触</text><text>{{ draft.choices[1] }}</text>
          </button>
          <button class="value" @click="change({ step: 2, editing: true })">
            <text>每周运动</text><text>{{ draft.choices[2] }}</text>
          </button>
        </view>
      </view>
      <view class="actions">
        <button class="permission" role="checkbox" :aria-checked="permission" @click="permission = !permission">
          <view class="box" :class="{ checked: permission }" />
          {{ self ? '同意以上资料仅用于本次预测' : '已获' + store.owner + '同意，仅用于本次预测' }}
        </button>
        <button class="primary" :disabled="!permission || nextMissing !== -1" @click="submit">确认并开始预测</button>
      </view>
      <view v-if="editor" class="measure-layer">
        <MeasurementEditor :group="editor" :data="draft.fields" @save="saveFields" @cancel="editor = null" />
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss">
$teal: #008c73;
.intake {
  padding: 18rpx 26rpx 12rpx;
  font-size: 32rpx;
  line-height: 1.4;
  color: #121817;
}
.card {
  border-radius: 28rpx;
  background: #fff;
  box-shadow: 0 7rpx 20rpx #1c745912, 0 1rpx 5rpx #1c745907;
}
.progress {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 132rpx;
  padding: 20rpx 26rpx;
  margin-bottom: 24rpx;
  text-align: left;
  border-radius: 24rpx;
  image { width: 88rpx; height: 88rpx; flex: none; margin-right: 24rpx; }
}
.progress-main { flex: 1; min-width: 0; }
.progress-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 35rpx;
  font-weight: 680;
  gap: 10rpx;
  text:last-child { flex: none; font-size: 30rpx; color: $teal; }
}
.track {
  margin-top: 14rpx;
  background: #dbe6ea;
  height: 17rpx;
  border-radius: 16rpx;
  overflow: hidden;
}
.fill { height: 100%; border-radius: inherit; background: #009e80; transition: width .22s; }
.incoming { display: flex; align-items: flex-start; }
.robot { width: 78rpx; height: 84rpx; flex: none; margin-right: 18rpx; }
.pair { display: flex; flex-direction: column; }
.bubble, .reply {
  max-width: 496rpx;
  padding: 20rpx 30rpx;
  border-radius: 26rpx;
  font-weight: 500;
  line-height: 43rpx;
  text-align: left;
}
.bubble { margin-bottom: 24rpx; }
.reply {
  display: flex;
  align-items: center;
  gap: 12rpx;
  align-self: flex-end;
  font-size: 33rpx;
  font-weight: 600;
  background: #c5fae9;
  margin-bottom: 24rpx;
  image { width: 29rpx; height: 29rpx; }
}
.question {
  flex: 1;
  min-width: 0;
  padding: 20rpx 26rpx 22rpx;
  font-size: 31rpx;
}
.question-text { font-size: 38rpx; font-weight: 680; margin-bottom: 20rpx; }
.option {
  display: flex;
  align-items: center;
  width: 100%;
  border-radius: 21rpx;
  min-height: 74rpx;
  margin-top: 12rpx;
  padding: 10rpx 25rpx;
  border: 2rpx solid #cdd6df;
  font-size: 33rpx;
  font-weight: 530;
  text-align: left;
  &.chosen { border-color: #009c7a; background: #e1fcf4; font-weight: 620; }
}
.radio, .box {
  flex: none;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 3rpx solid #9ca9b4;
  margin-right: 24rpx;
}
.box { border-radius: 8rpx; }
.checked {
  position: relative;
  background: #009578;
  border: 0;
  &::after {
    content: '';
    position: absolute;
    width: 10rpx;
    height: 18rpx;
    border: solid #fff;
    border-width: 0 5rpx 5rpx 0;
    transform: rotate(45deg);
    left: 13rpx;
    top: 6rpx;
  }
}
.primary {
  width: 100%;
  margin-top: 24rpx;
  line-height: 78rpx;
  font-size: 36rpx;
  font-weight: 650;
  color: #fff;
  border-radius: 22rpx;
  background: linear-gradient(102deg, #00a07f, #008c77);
  &[disabled] { color: #4c6962; background: #d7e9e4; }
}
.skip { margin-top: 12rpx; width: 100%; line-height: 68rpx; color: $teal; }
.review { padding: 0 30rpx; }
.preview { padding: 18rpx 30rpx 30rpx; }
.report-summary {
  margin-top: 20rpx;
  padding: 20rpx 26rpx;
  line-height: 1.7;
  font-size: 29rpx;
  color: #354e4c;
  background: #effaf7;
  border-radius: 20rpx;
}
.group {
  padding: 14rpx 0 18rpx;
  & + & { border-top: 1px solid #d8e3e4; }
}
.heading {
  display: flex;
  align-items: center;
  min-height: 64rpx;
  font-weight: 680;
  font-size: 37rpx;
  image { width: 52rpx; height: 52rpx; margin: 0 14rpx 0 -2rpx; }
}
.kit {
  position: relative;
  width: 40rpx;
  height: 37rpx;
  border-radius: 7rpx;
  border: 4rpx solid $teal;
  margin: 6rpx 19rpx 0 5rpx;
  &::before {
    content: ''; position: absolute;
    top: -12rpx; width: 14rpx; left: 5rpx; height: 7rpx;
    border: 4rpx solid $teal; border-radius: 5rpx; background: #fff;
  }
  view, view::before {
    position: absolute; width: 19rpx; height: 4rpx; background: $teal; border-radius: 4rpx;
    top: 50%; left: 50%; transform: translate(-50%, -50%);
  }
  view::before { content: ''; transform: translate(-50%, -50%) rotate(90deg); }
}
.date { font-size: 27rpx; color: #5b6c78; font-weight: 500; margin: 4rpx 0 0 20rpx; }
.edit {
  color: $teal;
  font-weight: 550;
  margin-left: auto;
  padding: 10rpx 0 10rpx 24rpx;
  line-height: 44rpx;
  font-size: 32rpx;
}
.value {
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 50rpx;
  line-height: 1.4;
  text-align: left;
  font-weight: 540;
  text:first-child { color: #576573; width: 54%; flex: none; }
  text:last-of-type { min-width: 0; overflow-wrap: anywhere; }
}
.arrow {
  margin-left: auto;
  width: 14rpx;
  height: 14rpx;
  flex: none;
  border: solid #889c9b;
  border-width: 3rpx 3rpx 0 0;
  transform: rotate(45deg);
}
.actions { padding: 0 12rpx 12rpx; }
.permission {
  display: flex;
  align-items: center;
  min-height: 112rpx;
  padding: 16rpx 8rpx;
  text-align: left;
  font-size: 31rpx;
  font-weight: 520;
}
.actions .primary { margin-top: 0; line-height: 88rpx; border-radius: 26rpx; }
.measure-layer {
  position: fixed;
  inset: 0;
  z-index: 40;
  /* #ifdef H5 */
  @media (min-width: 481px) { width: 390px; margin: 0 auto; }
  /* #endif */
}
</style>
