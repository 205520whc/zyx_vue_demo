<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, ref, type ComponentPublicInstance } from 'vue'
import type { MemberId } from '@/stores/archive'
import { createRenderer } from './organs'

const props = defineProps<{ owner: MemberId }>()
// Only allocate pixels for the chest and abdomen in the 887 × 1774 portraits.
const box = { x: 220, y: 336, width: 448, height: 640 }
const placement = [
  'left:' + box.x / 887 * 100 + '%', 'top:' + box.y / 1774 * 100 + '%',
  'width:' + box.width / 887 * 100 + '%', 'height:' + box.height / 1774 * 100 + '%',
].join(';')

type FrameSource = Pick<Window, 'requestAnimationFrame' | 'cancelAnimationFrame'>
let disposed = false
let cancel: (() => void) | undefined

function start(canvas: HTMLCanvasElement, clock: FrameSource) {
  if (disposed || !clock?.requestAnimationFrame) return
  canvas.width = box.width
  canvas.height = box.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.translate(-box.x, -box.y)
  const render = createRenderer(ctx, props.owner)
  const startTime = Date.now()
  let previous = -Infinity
  let frame: number
  const draw = () => {
    if (disposed) return
    const elapsed = Date.now() - startTime
    if (elapsed - previous >= 32) {
      previous = elapsed
      ctx.clearRect(box.x, box.y, box.width, box.height)
      render(elapsed)
    }
    frame = clock.requestAnimationFrame(draw)
  }
  draw()
  cancel = () => clock.cancelAnimationFrame(frame)
}

// #ifdef H5
const host = ref<HTMLElement | ComponentPublicInstance>()
onMounted(() => {
  const container = host.value instanceof HTMLElement ? host.value : host.value?.$el
  if (!container) return
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  container.appendChild(canvas)
  start(canvas, window)
})
// #endif
// #ifdef MP-WEIXIN
const instance = getCurrentInstance()!
onMounted(() => {
  uni.createSelectorQuery().in(instance.proxy!).select('#organs').node(result => {
    if (result?.node) start(result.node, result.node)
  }).exec()
})
// #endif

onBeforeUnmount(() => {
  disposed = true
  cancel?.()
})
</script>

<template>
  <!-- #ifdef H5 -->
  <view ref="host" class="organ-motion" :style="placement" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifdef MP-WEIXIN -->
  <canvas id="organs" type="2d" class="organ-motion" :style="placement" aria-hidden="true" />
  <!-- #endif -->
</template>

<style scoped>
.organ-motion { position: absolute; pointer-events: none; }
</style>
