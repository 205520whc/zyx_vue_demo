import { useAgentStore } from '@/stores/agent'
import type { MetricKey } from '@/stores/wearables'

export type Page = 'home' | 'report' | 'risk' | 'chat' | 'twin' | 'metrics' | 'devices' | 'profile'
  | 'archive' | 'personal' | 'record'

export function openMetric(key: MetricKey) {
  uni.navigateTo({ url: '/pages/metrics/detail?metric=' + key })
}

export function openConversation(topic: 'risk' | 'tasks' | 'predict', reportId = '') {
  useAgentStore().openTopic(topic, reportId)
  openPage('chat')
}

export function returnHome() {
  const pages = getCurrentPages()
  if (pages.length > 1 && pages[0].route === 'pages/home/index') {
    uni.navigateBack({ delta: pages.length - 1 })
  } else {
    uni.reLaunch({ url: '/pages/home/index' })
  }
}

export function openPage(page: Page) {
  if (page === 'home') return returnHome()
  const url = '/pages/' + page + '/index'
  // Reuse a page further down the stack, e.g. from a device back to its measurements.
  const stack = getCurrentPages()
  const index = stack.findIndex(entry => entry.route === url.slice(1))
  if (index < 0) uni.navigateTo({ url })
  else if (index !== stack.length - 1) uni.navigateBack({ delta: stack.length - 1 - index })
}
