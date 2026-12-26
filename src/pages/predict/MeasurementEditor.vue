<script setup lang="ts">
import { ref } from 'vue'
import type { Measurements } from './questions'

const props = defineProps<{ group: 'basic' | 'exam'; data: Measurements }>()
const emit = defineEmits<{ save: [data: Measurements]; cancel: [] }>()
const height = ref(String(props.data.height))
const weight = ref(String(props.data.weight))
const systolic = ref(props.data.pressure.split('/')[0])
const diastolic = ref(props.data.pressure.split('/')[1])
const glucose = ref(props.data.glucose)
const date = ref(props.data.date)
const error = ref('')

function validNumber(value: string) {
  return /^\d{1,3}(\.\d{1,2})?$/.test(value) && Number(value) > 0
}

function save() {
  if (props.group === 'basic') {
    if (!validNumber(height.value) || !validNumber(weight.value)) {
      error.value = '请输入有效的身高和体重'
      return
    }
    emit('save', { ...props.data, height: Number(height.value), weight: Number(weight.value) })
    return
  }
  if (![systolic.value, diastolic.value].every(value => /^\d{1,3}$/.test(value) && Number(value) > 0)) {
    error.value = '请填写完整的收缩压和舒张压'
    return
  }
  if (Number(systolic.value) <= Number(diastolic.value)) {
    error.value = '请核对收缩压与舒张压的顺序'
    return
  }
  if (!validNumber(glucose.value)) {
    error.value = '请输入有效的空腹血糖'
    return
  }
  emit('save', {
    ...props.data,
    date: date.value,
    pressure: Number(systolic.value) + '/' + Number(diastolic.value),
    glucose: glucose.value,
  })
}
</script>

<template>
  <view class="overlay" @click="emit('cancel')">
    <view class="sheet" @click.stop>
      <view class="heading">
        <text>{{ group === 'basic' ? '修改身高和体重' : '修改体检数据' }}</text>
        <button class="close" aria-label="取消修改" @click="emit('cancel')">
          <uni-icons type="closeempty" size="22" color="#546663" />
        </button>
      </view>
      <view v-if="group === 'basic'">
        <view class="field">
          <text>身高</text>
          <input v-model="height" aria-label="身高" type="digit" :maxlength="6" />
          <text>cm</text>
        </view>
        <view class="field">
          <text>体重</text>
          <input v-model="weight" aria-label="体重" type="digit" :maxlength="6" @confirm="save" />
          <text>kg</text>
        </view>
      </view>
      <view v-else>
        <view class="field">
          <text>检查日期</text>
          <picker mode="date" :value="date" @change="date = String($event.detail.value)">
            <view class="date">{{ date }} <uni-icons type="calendar" color="#008e7c" size="18" /></view>
          </picker>
        </view>
        <view class="field">
          <text>血压</text>
          <input v-model="systolic" aria-label="收缩压" placeholder="高压" type="number" :maxlength="3" />
          <text>/</text>
          <input v-model="diastolic" aria-label="舒张压" placeholder="低压" type="number" :maxlength="3" />
          <text>mmHg</text>
        </view>
        <view class="field">
          <text>空腹血糖</text>
          <input v-model="glucose" aria-label="空腹血糖" type="digit" :maxlength="6" @confirm="save" />
          <text>mmol/L</text>
        </view>
      </view>
      <view class="helper" :class="{ error }">{{ error || '修改仅用于本次演示评估，不会更改原体检报告。' }}</view>
      <button class="save" @click="save">保存修改</button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: flex-end;
  background: rgba(6, 35, 33, .32);
}
.sheet {
  width: 100%;
  max-height: 98%;
  overflow-y: auto;
  background: white;
  padding: 34rpx 36rpx calc(32rpx + var(--safe-bottom, 0px));
  border-radius: 36rpx 36rpx 0 0;
}
.heading, .field { display: flex; align-items: center; }
.heading { justify-content: space-between; font-size: 35rpx; font-weight: 650; margin-bottom: 12rpx; }
.close { width: 64rpx; height: 64rpx; border-radius: 50%; background: #f2f7f6; }
.field {
  height: 116rpx;
  gap: 14rpx;
  border-bottom: 1px solid #e6eceb;
  font-size: 30rpx;
  text:first-child { flex: 1; }
  text:last-child { color: #516562; }
}
.field input, .date {
  width: 140rpx;
  height: 72rpx;
  padding: 0 12rpx;
  font-size: 32rpx;
  text-align: center;
  background: #f1f7f6;
  border-radius: 14rpx;
}
.date {
  width: auto;
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 0 22rpx;
  cursor: pointer;
}
.helper { font-size: 26rpx; color: #647a77; margin: 26rpx 0 34rpx; }
.error { color: #bf4837; }
.save {
  background: #008e7c;
  color: white;
  font-weight: 600;
  font-size: 34rpx;
  border-radius: 22rpx;
  line-height: 92rpx;
}
</style>
