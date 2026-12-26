<script setup lang="ts">
import { ref } from 'vue'
import type { PersonalProfile } from '@/stores/archive'

type Field = 'conditions' | 'medications' | 'allergies' | 'familyHistory'
const props = defineProps<{
  field: { key: Field; title: string; placeholder: string }
  profile: PersonalProfile
}>()
const emit = defineEmits<{ apply: [change: Partial<PersonalProfile>]; cancel: [] }>()

// The sheet edits a second draft. Dismissing it leaves the outer form untouched.
const isCondition = props.field.key === 'conditions'
const statuses = ['无', '暂不清楚']
const initial = props.field.key === 'conditions' ? '' : props.profile[props.field.key]
const status = ref(statuses.includes(initial) ? initial : '')
const text = ref(status.value ? '' : initial)
const selected = ref([...props.profile.conditions])
const choices = [...new Set([
  '高血压', '血脂异常', '2 型糖尿病', '冠心病', '慢阻肺', '心衰', '哮喘', '脂肪肝',
  ...selected.value, ...statuses,
])]

function include(name: string) {
  // A negative or unknown history is exclusive with actual diagnoses.
  if (statuses.includes(name)) selected.value = [name]
  else if (!selected.value.includes(name)) {
    selected.value = [...selected.value.filter(item => !statuses.includes(item)), name]
  }
}

function toggle(name: string) {
  if (statuses.includes(name)) text.value = ''
  const index = selected.value.indexOf(name)
  if (index < 0) include(name)
  else selected.value.splice(index, 1)
}

function setStatus(value: string) {
  text.value = ''
  status.value = value
}

function apply() {
  const key = props.field.key
  const value = text.value.trim()
  if (key === 'conditions') {
    if (value) include(value)
    emit('apply', { conditions: selected.value })
  } else {
    emit('apply', { [key]: value || status.value })
  }
}
</script>

<template>
  <view class="veil" @click="emit('cancel')">
    <view class="sheet" role="dialog" :aria-label="field.title" @click.stop>
      <view class="header">
        <text>{{ field.title }}</text>
        <button class="close" aria-label="取消本项编辑" @click="emit('cancel')">
          <uni-icons type="closeempty" size="23" color="#536866" />
        </button>
      </view>
      <template v-if="isCondition">
        <view class="choices">
          <button v-for="choice in choices" :key="choice" class="choice"
            :class="{ active: selected.includes(choice) }" :aria-pressed="selected.includes(choice)"
            @click="toggle(choice)">{{ choice }}</button>
        </view>
        <input v-model="text" class="entry" :maxlength="30" :placeholder="field.placeholder"
          aria-label="其他已确诊疾病" :cursor-spacing="80" confirm-type="done" @confirm="apply" />
      </template>
      <template v-else>
        <textarea v-model="text" class="entry" :aria-label="field.title" :placeholder="field.placeholder"
          :maxlength="150" :cursor-spacing="100" @input="status = ''" />
        <view class="choices">
          <button v-for="item in statuses" :key="item" class="choice" :class="{ active: status === item }"
            :aria-pressed="status === item" @click="setStatus(item)">{{ item }}</button>
          <button class="clear" @click="setStatus('')">清空</button>
        </view>
      </template>
      <button class="confirm" @click="apply">确定</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.veil { position: absolute; inset: 0; z-index: 10; display: flex; align-items: flex-end; background: #10232255; }
.sheet {
  width: 100%; max-height: 96%; overflow-y: auto;
  background: white; border-radius: 36rpx 36rpx 0 0;
  padding: 30rpx 34rpx calc(32rpx + var(--safe-bottom, 0px));
}
.header {
  display: flex; align-items: center; justify-content: space-between;
  font-size: 36rpx; font-weight: 650;
}
.close { height: 70rpx; width: 70rpx; display: flex; align-items: center; justify-content: center; }
.choices { display: flex; flex-wrap: wrap; gap: 16rpx; margin-top: 22rpx; }
.choice {
  font-size: 29rpx; color: #39474a; padding: 12rpx 24rpx; background: #f3f7f7;
  border-radius: 18rpx; border: 2rpx solid #e1e9eb; word-break: break-all;
  &.active { color: #00654c; font-weight: 550; background: #dcf9ef; border-color: #008971; }
}
.clear { color: #526560; margin-left: auto; padding: 0 20rpx; font-size: 28rpx; }
.entry {
  box-sizing: border-box; width: 100%; height: 94rpx; padding: 18rpx 24rpx; margin-top: 24rpx;
  background: #f7faf9; border: 2rpx solid #cfdedb; border-radius: 16rpx; font-size: 30rpx;
}
textarea.entry { height: 205rpx; }
.confirm {
  margin-top: 30rpx; line-height: 92rpx; color: white; background: #008d74;
  font-size: 34rpx; font-weight: 650; border-radius: 24rpx;
}
</style>
