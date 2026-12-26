<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
import { useAgentStore } from '@/stores/agent'
import { useHealthStore } from '@/stores/health'

onLaunch(() => {
  useHealthStore().restore()
  useAgentStore()
})
</script>

<style lang="scss">
page {
  height: 100%;
  color: #172127;
  font: 30rpx/1.5 -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  background: #f3faf9;
  -webkit-font-smoothing: antialiased;
}
view, text, image, scroll-view, button, input, textarea {
  box-sizing: border-box;
}
.screen button {
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  font: inherit;
  color: inherit;
  line-height: inherit;
}
.screen button::after { border: 0; }
button[disabled] { background: none; }
button:active { opacity: .78; }
/* #ifdef H5 */
/* The framework otherwise preloads a remote transition shadow after three seconds. */
body::after { animation: none !important; }
body, uni-page-body { background: radial-gradient(ellipse at top, #fcffff, #e2eeef); }
uni-page-body { height: 100%; }
uni-button, [role="button"], [role="checkbox"], uni-slider, uni-checkbox { cursor: pointer; }
uni-button:focus-visible, [tabindex]:focus-visible { outline: 2px solid #008e7c; outline-offset: -2px; }
::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
/* #endif */
</style>
