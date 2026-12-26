<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import PageShell from '@/components/PageShell.vue'
import { ageFromBirth, copyProfile, type PersonalProfile } from '@/stores/archive'
import { useHealthStore } from '@/stores/health'
import HealthFieldSheet from './HealthFieldSheet.vue'

const store = useHealthStore()
const genders = ['男', '女'] as const
const fields = [
  { key: 'medications', title: '长期用药', placeholder: '填写药品名称和服用情况，可分行填写' },
  { key: 'allergies', title: '过敏史', placeholder: '填写过敏的药物、食物等' },
  { key: 'familyHistory', title: '家族病史', placeholder: '填写亲属关系和已确诊的疾病' },
] as const
const conditions = { key: 'conditions', title: '已确诊疾病', placeholder: '输入其他已确诊的疾病' } as const
const editor = ref<(typeof fields)[number] | typeof conditions | null>(null)
const now = new Date()
const currentMonth = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0')

let memberId = store.member.id
const draft = reactive(copyProfile(store.profile))
const birth = computed(() => {
  const [year, month] = draft.birthMonth.split('-')
  return year + ' 年 ' + Number(month) + ' 月'
})
watch(() => store.member.id, id => {
  memberId = id
  editor.value = null
  Object.assign(draft, copyProfile(store.profile))
})

function applyField(change: Partial<PersonalProfile>) {
  Object.assign(draft, change)
  editor.value = null
}

function leave() {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.redirectTo({ url: '/pages/archive/index' })
}

function save() {
  const label = draft.label.trim()
  if (!label || label.length > 5) {
    uni.showToast({ title: '请填写 1 至 5 字的称呼', icon: 'none' })
    return
  }
  if (draft.birthMonth > currentMonth || !/^\d{4}-(0[1-9]|1[0-2])$/.test(draft.birthMonth)) {
    uni.showToast({ title: '请选择有效的出生年月', icon: 'none' })
    return
  }
  if (store.saveProfile(memberId, { ...draft, label })) leave()
}
</script>

<template>
  <PageShell mode="personal" title="编辑个人信息">
    <scroll-view class="form" scroll-y :show-scrollbar="false">
      <view class="body">
        <view class="card">
          <view class="heading">
            <image class="person" src="/static/icons/person-active.svg" />
            <text>基本信息</text>
          </view>
          <view class="row name">
            <text>称呼</text>
            <view class="identity">
              <image class="portrait" :src="'/static/art/' + store.member.id + '.png'" />
              <input v-model="draft.label" class="label" aria-label="称呼" :maxlength="5"
                :style="{ width: Math.max(2, draft.label.length) + 0.4 + 'em' }"
                placeholder="称呼" confirm-type="done" />
            </view>
          </view>
          <view class="row gender">
            <text>性别</text>
            <view class="segments">
              <button v-for="gender in genders" :key="gender" class="segment"
                :class="{ selected: gender === draft.gender }" :aria-pressed="gender === draft.gender"
                @click="draft.gender = gender">{{ gender }}</button>
            </view>
          </view>
          <picker class="birth" mode="date" fields="month" start="1900-01" :end="currentMonth"
            :value="draft.birthMonth" @change="draft.birthMonth = String($event.detail.value).slice(0, 7)">
            <view class="row date-row">
              <text>出生年月</text>
              <view class="calendar">
                <uni-icons type="calendar" size="22" color="#008c6d" />
                <text>{{ birth }}</text>
                <view class="arrow" />
              </view>
            </view>
            <view class="age">自动计算年龄 · {{ ageFromBirth(draft.birthMonth) }} 岁</view>
          </picker>
        </view>

        <view class="card">
          <view class="heading">
            <view class="kit"><view /></view>
            <text>健康情况</text>
          </view>
          <button class="row diagnoses" @click="editor = conditions">
            <text>已确诊疾病</text>
            <view class="add"><uni-icons type="plusempty" size="19" color="#00846a" />添加</view>
          </button>
          <view class="tags">
            <button v-for="(item, i) in draft.conditions" :key="item" class="tag"
              :aria-label="'移除' + item" @click="draft.conditions.splice(i, 1)">
              <text>{{ item }}</text>
              <uni-icons type="closeempty" size="15" color="#006b50" />
            </button>
            <button v-if="!draft.conditions.length" class="empty" @click="editor = conditions">未填写</button>
          </view>
          <button v-for="field in fields" :key="field.key" class="row history" @click="editor = field">
            <text>{{ field.title }}</text>
            <text class="value">{{ draft[field.key] || '未填写' }}</text>
            <view class="arrow" />
          </button>
          <view class="tip">
            <uni-icons type="info" size="19" color="#667778" />
            <text>不了解的情况可选「暂不清楚」，以后再补充。</text>
          </view>
        </view>
        <view class="local-note">仅供演示，修改将保存在本机。请勿填写真实资料。</view>
      </view>
    </scroll-view>
    <view class="actions">
      <button class="cancel" @click="leave">取消</button>
      <button class="save" @click="save">保存修改</button>
    </view>
    <HealthFieldSheet v-if="editor" :field="editor" :profile="draft" @apply="applyField" @cancel="editor = null" />
  </PageShell>
</template>

<style scoped lang="scss">
$teal: #00866d;
$line: 1px solid #dce3e7;
.form { flex: 1; min-height: 0; height: 0; }
.body { padding: 14rpx 24rpx 30rpx; }
.card {
  background: white;
  border-radius: 30rpx;
  box-shadow: 0 7rpx 18rpx #16645510, 0 1rpx 4rpx #16645509;
  padding: 27rpx 31rpx 30rpx;
  & + & { margin-top: 26rpx; }
}
.heading, .identity, .segments, .calendar, .add, .tags, .tag, .tip, .actions {
  display: flex;
  align-items: center;
}
.heading { gap: 18rpx; font-size: 40rpx; line-height: 55rpx; font-weight: 680; }
.person { width: 56rpx; height: 56rpx; margin: 0 -6rpx; }
.kit {
  width: 50rpx; height: 40rpx; border: 5rpx solid $teal; border-radius: 7rpx;
  position: relative; margin-top: 9rpx;
  &::before {
    content: ''; position: absolute; top: -15rpx; left: 8rpx; right: 8rpx; height: 10rpx;
    border: 5rpx solid $teal; border-bottom: 0; border-radius: 6rpx 6rpx 0 0;
  }
  view, view::before {
    position: absolute; width: 22rpx; height: 5rpx;
    top: 50%; left: 50%; transform: translate(-50%, -50%); background: $teal; border-radius: 4rpx;
  }
  view::before { content: ''; transform: translate(-50%, -50%) rotate(90deg); }
}
.row {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  font-size: 33rpx;
  line-height: 1.4;
  font-weight: 550;
  text-align: left;
  color: #333944;
}
.name { min-height: 133rpx; }
.portrait { height: 88rpx; width: 88rpx; margin-right: 10rpx; border-radius: 50%; }
.label {
  color: #101719;
  font-size: 37rpx;
  height: 80rpx;
  font-weight: 650;
  text-align: right;
}
.gender { min-height: 110rpx; border-top: $line; border-bottom: $line; }
.segments { background: #e9eef1; border-radius: 20rpx; }
.segment {
  width: 146rpx; line-height: 64rpx; font-size: 32rpx; font-weight: 600;
  &.selected { color: white; border-radius: 20rpx; background: linear-gradient(105deg, #00a081, #00886e); }
}
.birth { cursor: pointer; padding-top: 26rpx; }
.calendar { color: #101719; gap: 14rpx; }
.arrow {
  flex: none; width: 18rpx; height: 18rpx; transform: rotate(45deg);
  border: solid #656b74; border-width: 4rpx 4rpx 0 0; margin: 0 10rpx 0 5rpx;
}
.age { text-align: right; margin: 8rpx 34rpx 0 0; font-size: 27rpx; color: #5d6771; }
.diagnoses, .history { color: #101719; font-weight: 600; }
.diagnoses { min-height: 96rpx; margin-top: 5rpx; }
.add { font-size: 30rpx; color: $teal; gap: 6rpx; }
.tags { flex-wrap: wrap; gap: 15rpx; margin-bottom: 24rpx; }
.tag {
  min-height: 56rpx; padding: 5rpx 15rpx 5rpx 22rpx; max-width: 100%; gap: 12rpx;
  border-radius: 16rpx; color: #00664c; background: #d9f7ec; font-weight: 600; font-size: 29rpx;
  text { word-break: break-all; text-align: left; }
}
.empty { font-size: 29rpx; line-height: 56rpx; color: #687783; }
.history { min-height: 88rpx; border-top: $line; }
.value {
  flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 30rpx; font-weight: 500; color: #535966; text-align: right; margin: 0 16rpx 0 25rpx;
}
.tip { border-top: $line; padding-top: 29rpx; font-size: 26rpx; gap: 13rpx; color: #5c676e; }
.local-note { color: #5e7473; font-size: 24rpx; text-align: center; margin-top: 26rpx; }
.actions {
  flex: none; background: white; gap: 18rpx; padding: 25rpx 32rpx calc(28rpx + var(--safe-bottom, 0px));
  box-shadow: 0 -5rpx 20rpx #2f777310; border-radius: 30rpx 30rpx 0 0;
  button { border-radius: 26rpx; font-weight: 640; height: 94rpx; font-size: 38rpx; line-height: 90rpx; }
  .cancel { flex: 1; border: 3rpx solid $teal; color: $teal; }
  .save { flex: 2; color: white; background: linear-gradient(105deg, #00a083, #00866c); }
}
</style>
