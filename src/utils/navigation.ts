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

export function askAboutRisk(reportId: string, disease: number) {
  useAgentStore().discussReport(reportId, { disease })
  openPage('chat')
}

export function askAboutComparison(reportId: string, previousId: string) {
  useAgentStore().discussReport(reportId, { previousId })
  openPage('chat')
}

type ReportPage = 'risk' | 'archive' | 'twin'
type Target = { report?: string; disease?: string; tab?: string }
let returning: { page: ReportPage; target: Target } | undefined

// Report → twin → report is a loop. Reuse the earlier page and deliver the
// new selection onShow, since navigateBack does not pass onLoad parameters.
export function takeRiskTarget(page: ReportPage) {
  if (returning?.page !== page) return
  const { target } = returning
  returning = undefined
  return target
}

function openTarget(page: ReportPage, target: Target) {
  const path = 'pages/' + page + '/index'
  const stack = getCurrentPages()
  const index = stack.findIndex(item => item.route === path)
  if (index >= 0 && index < stack.length - 1) {
    returning = { page, target }
    uni.navigateBack({ delta: stack.length - 1 - index, fail: () => { returning = undefined } })
    return
  }
  const query = Object.entries(target).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&')
  uni.navigateTo({ url: '/' + path + '?' + query })
}

export function openRiskReport(reportId: string, disease?: number) {
  const target: Target = { report: reportId }
  if (disease !== undefined) target.disease = String(disease)
  openTarget('risk', target)
}

export function openRiskHistory() {
  openTarget('archive', { tab: 'predictions' })
}

export function openRecords() {
  openTarget('archive', { tab: 'records' })
}

export function openTwin(reportId: string) {
  openTarget('twin', { report: reportId })
}

export function openRiskComparison(reportId: string) {
  uni.navigateTo({ url: '/pages/risk/compare?report=' + encodeURIComponent(reportId) })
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
