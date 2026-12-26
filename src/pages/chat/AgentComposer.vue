<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useHealthStore } from '@/stores/health'

const props = defineProps<{ busy: boolean }>()
const emit = defineEmits<{
  ask: [text: string]
  attach: [kind: 'image' | 'pdf', path: string]
  layout: []
}>()

const store = useHealthStore()
const draft = ref('')
const panel = ref<'files' | 'voice' | ''>('')
const samples = computed(() => [
  '帮' + store.owner + '预测未来 3 年的慢病风险',
  '帮我解读' + store.owner + '的体检报告',
  store.owner + '最近睡得怎么样？',
])
// The OS file chooser can finish after the user has left this conversation.
let active = true
onBeforeUnmount(() => { active = false })

function ready() {
  if (!active) return false
  if (!props.busy) return true
  uni.showToast({ title: '请等待本次预测完成', icon: 'none' })
  return false
}

function closeTools() {
  panel.value = ''
}

function togglePanel(target: 'files' | 'voice') {
  if (!ready()) return
  if (panel.value === target) return closeTools()
  uni.hideKeyboard()
  panel.value = target
}

function fillSample(text: string) {
  if (!ready()) return
  draft.value = text
  closeTools()
}

function send() {
  if (!ready()) return
  const text = draft.value.trim()
  if (!text) return
  draft.value = ''
  closeTools()
  emit('ask', text)
}

function fileError(error: { errMsg?: string }) {
  if (active && !/cancel/i.test(error.errMsg || '')) {
    uni.showToast({ title: '无法选择文件，请重试', icon: 'none' })
  }
}

function choosePhoto(source: 'album' | 'camera') {
  if (!ready()) return
  closeTools()
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: [source],
    success: ({ tempFilePaths }) => {
      const path = typeof tempFilePaths === 'string' ? tempFilePaths : tempFilePaths[0]
      if (path && ready()) emit('attach', 'image', path)
    },
    fail: fileError,
  })
}

function invalidPdf() {
  uni.showToast({ title: '请选择有效的 PDF 文件', icon: 'none' })
}

function choosePdf() {
  if (!ready()) return
  closeTools()
  // #ifdef H5
  uni.chooseFile({
    count: 1, type: 'all', extension: ['.pdf'],
    success: async ({ tempFiles }) => {
      const file = Array.isArray(tempFiles) ? tempFiles[0] : tempFiles
      if (!ready()) return
      if (!(file instanceof File) || !/\.pdf$/i.test(file.name)) return invalidPdf()
      try {
        const signature = await file.slice(0, 5).text()
        if (!ready()) return
        if (signature !== '%PDF-') return invalidPdf()
        const pdf = file.slice(0, file.size, 'application/pdf')
        emit('attach', 'pdf', URL.createObjectURL(pdf))
      } catch {
        fileError({})
      }
    },
    fail: fileError,
  })
  // #endif
  // #ifdef MP-WEIXIN
  uni.chooseMessageFile({
    count: 1, type: 'file', extension: ['pdf'],
    success: ({ tempFiles }) => {
      const file = tempFiles[0]
      if (!file || !ready()) return
      if (!/\.pdf$/i.test(file.name)) return invalidPdf()
      emit('attach', 'pdf', file.path)
    },
    fail: fileError,
  })
  // #endif
}

watch(() => props.busy, closeTools)
watch(panel, () => emit('layout'), { flush: 'post' })
defineExpose({ closeTools })
</script>

<template>
  <view class="composer-wrap" @click.stop>
    <view class="composer">
      <button class="add" :class="{ expanded: panel === 'files' }" aria-label="添加附件"
        :aria-expanded="panel === 'files'" @click="togglePanel('files')">
        <view class="plus" />
      </button>
      <input v-model="draft" class="editor" :disabled="busy"
        :placeholder="busy ? '请等待本次预测完成' : '问问小亦…'"
        placeholder-style="color: #73808b" aria-label="问问小亦"
        :maxlength="500" confirm-type="send" :cursor-spacing="12"
        @focus="closeTools" @keyboardheightchange="emit('layout')" @confirm="send" />
      <button class="mic" aria-label="模拟语音输入" :aria-expanded="panel === 'voice'" @click="togglePanel('voice')">
        <uni-icons type="mic" size="28" :color="panel === 'voice' ? '#008e72' : '#68727d'" />
      </button>
      <button class="send" aria-label="发送" :disabled="busy || !draft.trim()" @click="send">
        <view class="arrow" />
      </button>
    </view>
    <view v-if="panel === 'files'" class="tools">
      <view class="files">
        <button class="tool" @click="choosePhoto('album')">
          <uni-icons type="images" size="26" color="#008e7c" />相册
        </button>
        <button class="tool" @click="choosePhoto('camera')">
          <uni-icons type="camera" size="26" color="#008e7c" />拍照
        </button>
        <button class="tool" @click="choosePdf">
          <uni-icons type="paperclip" size="26" color="#008e7c" />PDF
        </button>
      </view>
      <text>附件仅在本机预览，不会上传或识别</text>
    </view>
    <view v-else-if="panel === 'voice'" class="tools voice">
      <text>模拟语音 · 选择示例填入，不会录音</text>
      <button v-for="sample in samples" :key="sample" class="sample" @click="fillSample(sample)">
        {{ sample }}
      </button>
    </view>
  </view>
</template>

<style scoped lang="scss">
.composer-wrap { width: 100%; flex: none; padding: 12rpx 20rpx 20rpx; }
.composer {
  height: 92rpx; padding: 0 11rpx; display: flex; align-items: center;
  border-radius: 48rpx; background: #fff; box-shadow: 0 7rpx 25rpx #12584615;
}
.editor {
  flex: 1; min-width: 0; height: 80rpx; margin: 0 6rpx 0 8rpx; font-size: 33rpx;
  /* #ifdef H5 */
  font-size: max(16px, 33rpx);
  /* #endif */
}
.add, .mic, .send {
  display: flex; align-items: center; justify-content: center;
  flex: none; width: 83rpx; height: 90rpx;
}
.plus {
  position: relative; width: 47rpx; height: 47rpx; border-radius: 50%;
  border: 4rpx solid #65717b; transition: transform .18s;
  &::before, &::after {
    content: ''; position: absolute; left: 8rpx; top: 18rpx;
    width: 23rpx; height: 4rpx; border-radius: 4rpx; background: #65717b;
  }
  &::after { transform: rotate(90deg); }
}
.expanded .plus { transform: rotate(45deg); }
.send { border-radius: 50%; &[disabled] { background: transparent; } }
.arrow {
  display: flex; justify-content: center; align-items: center; position: relative;
  width: 64rpx; height: 64rpx; border-radius: 50%; background: #008c72;
  &::before, &::after { content: ''; position: absolute; }
  &::before { width: 5rpx; height: 30rpx; border-radius: 4rpx; background: #fff; }
  &::after {
    width: 18rpx; height: 18rpx; top: 19rpx;
    border: solid white; border-width: 5rpx 5rpx 0 0; transform: rotate(-45deg);
  }
}
.tools {
  background: #fff; border-radius: 30rpx; margin-top: 16rpx; padding: 20rpx;
  font-size: 25rpx; color: #566661; text-align: center;
}
.files { display: flex; gap: 20rpx; margin-bottom: 16rpx; }
.tool {
  display: flex; flex-direction: column; align-items: center; gap: 6rpx;
  flex: 1; background: #f1f9f6; border-radius: 18rpx; padding: 14rpx 0;
  color: #263432; font-size: 27rpx;
}
.sample {
  color: #08715f; font-size: 29rpx; padding: 14rpx 0; line-height: 1.45;
  &:first-of-type { margin-top: 12rpx; }
  & + & { border-top: 1px solid #e5efec; }
}
</style>
