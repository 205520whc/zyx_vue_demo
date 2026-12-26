<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageShell from '@/components/PageShell.vue'
import { useHealthStore } from '@/stores/health'
import { draftFor, measurements, validate } from './measurements'
import OriginalSheet from './OriginalSheet.vue'

const store = useHealthStore()
const memberId = store.member.id
const today = new Date()
const lastDate = [today.getFullYear(), today.getMonth() + 1, today.getDate()].map(n => String(n).padStart(2, '0')).join('-')
const reportId = ref('')
const report = computed(() => store.member.id === memberId
  ? store.reports.find(item => item.id === reportId.value)
  : undefined)
const original = computed(() => report.value && store.originalReport(report.value.id))
const draft = ref<ReturnType<typeof draftFor> | null>(null)
const error = ref<ReturnType<typeof validate>>(null)
const previewing = ref(false)
const title = computed(() => previewing.value ? '原始报告单' : draft.value ? '编辑报告' : '报告详情')
const date = computed(() => (draft.value?.date || report.value?.date || '').replace(/-/g, '.'))
let directEdit = false

onLoad(options => {
  reportId.value = options?.id ?? ''
  directEdit = options?.edit === '1'
  if (directEdit) edit()
})

// Never show an open draft under a different family member.
watch(() => store.member.id, () => {
  draft.value = null
  previewing.value = false
})

function edit() {
  if (report.value) draft.value = draftFor(report.value)
  error.value = null
}

function back() {
  if (previewing.value) previewing.value = false
  else if (draft.value && !directEdit) draft.value = null
  else if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.redirectTo({ url: '/pages/archive/index' })
}

function save() {
  const data = draft.value
  if (!data || !report.value) return
  error.value = validate(data)
  if (error.value) {
    uni.showToast({ title: error.value.message, icon: 'none' })
    return
  }
  const saved = store.saveReport(memberId, {
    id: report.value.id,
    date: data.date,
    height: Number(data.height),
    weight: Number(data.weight),
    pressure: Number(data.systolic) + '/' + Number(data.diastolic),
    glucose: data.glucose,
    tg: data.tg,
    a1c: data.a1c,
  })
  if (saved) back()
}
</script>

<template>
  <PageShell :title="title" mode="record" custom-back @back="back">
    <view v-if="!report || !original" class="empty">
      <view>当前档案中没有这份报告</view>
      <button class="cancel" @click="back">返回档案</button>
    </view>
    <OriginalSheet v-else-if="previewing" class="preview" :report="original" :editing="!!draft" @close="back" />
    <template v-else>
      <scroll-view class="body" scroll-y :show-scrollbar="false" :scroll-into-view="error && draft ? 'field-' + error.key : ''">
        <view class="identity">
          <image class="avatar" :src="'/static/art/' + memberId + '.png'" />
          <view class="heading">
            <view>{{ date.slice(0, 4) }} 年体检报告</view>
            <view class="meta">{{ store.member.label }}<text v-if="!draft"> · {{ date }}</text></view>
          </view>
          <button v-if="draft" class="open-original" @click="previewing = true">
            <uni-icons type="list" color="#008567" size="43rpx" />查看原件
          </button>
        </view>
        <template v-if="!draft">
          <button class="card source open-original" @click="previewing = true">
            <view class="paper" aria-hidden="true"><view class="fold" /><view class="grid" /></view>
            <view class="heading">
              <view>原始报告单</view>
              <view class="meta">共 1 页</view>
            </view>
            查看原件 <view class="arrow" />
          </button>
          <view class="card details">
            <view class="section-title">
              <view class="clipboard" aria-hidden="true" />
              <text>体检指标</text>
              <text class="sample">示例数据</text>
            </view>
            <view v-for="row in measurements" :key="row.key" class="reading">
              <text class="label">{{ row.label }}</text>
              <text class="value">{{ report[row.key] }}</text>
              <text class="unit">{{ row.unit }}</text>
            </view>
          </view>
        </template>
        <view v-else class="card form">
          <view class="field">
            <text class="label">体检日期</text>
            <picker class="date-picker" mode="date" :end="lastDate" :value="draft.date" @change="draft.date = String($event.detail.value)">
              <view class="date">
                <uni-icons type="calendar" color="#008567" size="45rpx" />
                <text>{{ date }}</text>
                <uni-icons type="down" color="#536168" size="31rpx" />
              </view>
            </picker>
          </view>
          <view v-for="row in measurements" :id="'field-' + row.key" :key="row.key" class="field" :class="{ invalid: error?.key === row.key }">
            <text class="label">{{ row.label }}</text>
            <view v-if="row.key === 'pressure'" class="pressure">
              <input v-model="draft.systolic" aria-label="收缩压" type="number" :maxlength="3" @input="error = null" />
              <text>/</text>
              <input v-model="draft.diastolic" aria-label="舒张压" type="number" :maxlength="3" @input="error = null" />
            </view>
            <input v-else v-model="draft[row.key]" :aria-label="row.label" type="digit" :maxlength="6" @input="error = null" />
            <text class="unit">{{ row.unit }}</text>
          </view>
          <view class="note" :class="{ warning: error }">
            <uni-icons type="info" :color="error ? '#b84029' : '#00816d'" size="37rpx" />
            <text>{{ error?.message || '保存后将更新历年指标对比，原始报告单不变。' }}</text>
          </view>
        </view>
      </scroll-view>

      <view class="actions">
        <template v-if="draft">
          <button class="cancel" @click="back">取消</button>
          <button class="save" @click="save">保存修改</button>
        </template>
        <button v-else class="edit" @click="edit">
          <uni-icons type="compose" size="50rpx" color="white" />编辑报告
        </button>
      </view>
    </template>
  </PageShell>
</template>

<style scoped lang="scss">
$teal: #008567;
.preview { height: 100%; min-height: 0; }
.body {
  flex: 1;
  min-height: 0;
  height: 0;
  color: #111719;
  background: linear-gradient(152deg, #e1faf4, #ecfbf9 45%, #dcfaf4);
}
.identity, .open-original, .section-title, .field, .reading, .pressure, .date, .note, .actions, .edit {
  display: flex;
  align-items: center;
}
.identity { margin: 18rpx 34rpx 28rpx; }
.avatar { flex: none; width: 134rpx; height: 134rpx; margin-right: 21rpx; border-radius: 50%; }
.heading { flex: 1; color: #101617; font-size: 42rpx; line-height: 1.35; font-weight: 700; }
.meta { font-size: 32rpx; margin-top: 5rpx; color: #57636d; font-weight: 450; }
.card {
  margin: 0 18rpx 28rpx;
  background: #fff;
  border-radius: 30rpx;
  box-shadow: 0 8rpx 24rpx #23595012, 0 1rpx 6rpx #23595007;
}
.open-original { color: $teal; font-size: 32rpx; font-weight: 600; gap: 12rpx; height: 90rpx; }
.source {
  padding: 0 35rpx 0 44rpx;
  text-align: left;
  height: 210rpx;
  .heading { padding-left: 26rpx; margin-right: 6rpx; border-left: 2rpx solid #c8d2da; }
}
.arrow { width: 20rpx; height: 20rpx; border: solid $teal; border-width: 5rpx 5rpx 0 0; transform: rotate(45deg); }
.paper {
  position: relative;
  width: 126rpx;
  height: 146rpx;
  margin-right: 17rpx;
  border-radius: 10rpx;
  box-shadow: inset 0 0 0 2rpx #b7d6ef, 0 6rpx 14rpx #4a759331;
  background: linear-gradient(#fafcff, #f0f7fd);
}
.fold {
  position: absolute;
  top: 0;
  right: 0;
  width: 33rpx;
  height: 33rpx;
  border-radius: 0 0 0 8rpx;
  background: linear-gradient(45deg, #b1d8ff, #7eb8ef 49%, white 50%);
}
.paper::before, .paper::after {
  content: '';
  position: absolute;
  left: 14%;
  height: 5%;
  border-radius: 4rpx;
  background: #b6d8f5;
}
.paper::before { width: 38%; top: 15%; box-shadow: 0 14rpx 0 #cfdeef; }
.paper::after { width: 72%; top: 36%; }
.grid {
  position: absolute;
  inset: 51% 14% 12%;
  background:
    linear-gradient(#cce3f8 2rpx, transparent 2rpx) 0 0 / 100% 33.33%,
    linear-gradient(90deg,#cce3f8 2rpx, transparent 2rpx) 0 0 / 33.33% 100%,
    linear-gradient(90deg, #b9d9f8 33%, #edf7ff 33%);
  border: 2rpx solid #bcdbf6;
}
.details { padding: 0 32rpx 25rpx; }
.section-title { height: 121rpx; font-size: 42rpx; font-weight: 700; gap: 26rpx; }
.clipboard {
  position: relative;
  width: 46rpx;
  height: 51rpx;
  margin-left: 5rpx;
  border: 5rpx solid #009673;
  border-radius: 9rpx;
  &::before, &::after { content: ''; position: absolute; left: 50%; transform: translateX(-50%); }
  &::before { top: -12rpx; width: 18rpx; height: 8rpx; background: white; border: 4rpx solid #009673; border-radius: 6rpx; }
  &::after { top: 14rpx; width: 22rpx; height: 4rpx; background: #009673; box-shadow: 0 11rpx #009673; }
}
.sample { margin-left: auto; font-size: 30rpx; font-weight: 450; color: #606b73; }
.reading {
  min-height: 102rpx;
  padding: 0 10rpx;
  & + & { border-top: 1px solid #dfe5ea; }
}
.label { flex: 1; font-weight: 600; font-size: 35rpx; }
.value { font-size: 42rpx; font-weight: 680; }
.unit { color: #525b64; font-size: 31rpx; font-weight: 450; margin-left: 10rpx; white-space: nowrap; }
.form { padding: 14rpx 25rpx 6rpx; }
.field {
  height: 118rpx;
  border-bottom: 1px solid #dfe5ea;
  .label { font-size: 34rpx; }
  .unit { width: 100rpx; margin-left: 20rpx; font-size: 29rpx; }
  input, .date {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    height: 78rpx;
    width: 300rpx;
    font-size: 36rpx;
    font-weight: 550;
    border-radius: 15rpx;
    border: 2rpx solid #b7c2cc;
    padding: 0 24rpx;
    background: #fff;
    caret-color: $teal;
  }
  input:focus-within { background: #e5f9f2; border-color: #009d79; box-shadow: 0 0 0 2rpx #009d79; }
  &.invalid input { border-color: #c04d30; }
  .date {
    width: 420rpx;
    justify-content: space-between;
    font-size: 34rpx;
    cursor: pointer;
  }
}
.pressure {
  width: 300rpx;
  justify-content: space-between;
  font-size: 35rpx;
  input { width: 130rpx; padding: 0 12rpx; text-align: center; }
}
.note {
  min-height: 125rpx;
  gap: 10rpx;
  font-size: 27rpx;
  color: #50616b;
  &.warning { color: #b84029; }
}
.actions {
  gap: 24rpx;
  padding: 28rpx 24rpx calc(28rpx + var(--safe-bottom));
  border-radius: 34rpx 34rpx 0 0;
  background: #fff;
  box-shadow: 0 -3rpx 17rpx #236b610f;
  button { height: 96rpx; line-height: 96rpx; border-radius: 28rpx; font-weight: 650; font-size: 40rpx; }
}
.actions .edit, .actions .save { flex: 1; color: white; background: linear-gradient(110deg, #009e87, #008568); }
.actions .edit { gap: 20rpx; justify-content: center; }
.actions .cancel, .empty .cancel {
  width: 222rpx;
  border: 3rpx solid $teal;
  color: $teal;
  line-height: 90rpx;
  border-radius: 28rpx;
}
.empty {
  text-align: center;
  margin-top: 180rpx;
  .cancel { margin: 32rpx auto; }
}
</style>
