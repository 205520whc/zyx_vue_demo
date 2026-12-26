import type { Prediction } from '@/stores/agent'
import { diseases } from '@/stores/health'

export const riskColors = ['#f57c00', '#009c7e', '#187bff', '#535f6c', '#535f6c', '#535f6c']
export const riskIcons = ['lungs', 'heart', 'heart-pulse', 'pancreas', 'kidneys', 'brain']
  .map(icon => '/static/icons/' + icon + '.svg')

const pad = (n: number) => String(n).padStart(2, '0')

export function reportDate(created: number) {
  const d = new Date(created)
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('.')
}

export function reportTime(created: number, seconds = true) {
  const d = new Date(created)
  return pad(d.getHours()) + ':' + pad(d.getMinutes()) + (seconds ? ':' + pad(d.getSeconds()) : '')
}

// Use a short date unless it would be ambiguous in this member's history.
export function reportLabel(report: Prediction, reports: Prediction[]) {
  const date = reportDate(report.created)
  const sameDay = reports.filter(r => r.id !== report.id && reportDate(r.created) === date)
  if (!sameDay.length) return date
  const sameMinute = sameDay.some(r => Math.floor(r.created / 60000) === Math.floor(report.created / 60000))
  return date + ' ' + reportTime(report.created, sameMinute)
}

export function changeLabel(current: number, previous?: number, short = false) {
  if (previous === undefined) return '暂无对比'
  const delta = Math.round((current - previous) * 100) / 100
  if (delta === 0) return '持平'
  const direction = delta > 0 ? (short ? '↑' : '上升') : (short ? '↓' : '下降')
  return direction + ' ' + Math.abs(delta) + ' 个百分点'
}

export function comparisonSummary(current: Prediction, previous: Prediction, count = 3, lead = '与上次相比') {
  const groups: Record<string, string[]> = { 下降: [], 上升: [], 持平: [] }
  diseases.slice(0, count).forEach((name, i) => {
    const delta = current.member.risks[i] - previous.member.risks[i]
    groups[delta < 0 ? '下降' : delta > 0 ? '上升' : '持平'].push(name)
  })
  const clauses = Object.entries(groups).filter(([, names]) => names.length).map(([trend, names]) => {
    const who = names.length === 2 ? names.join('和') : names.join('、')
    return who + '的预测风险' + trend
  })
  return [lead, ...clauses].join('，') + '。'
}

// Use a whole-number frequency for the tenths of a percent in the demo.
export function riskPopulation(risk: number) {
  const units = Math.round(risk * 10)
  return [100, 200, 500, 1000].find(n => (units * n) % 1000 === 0) ?? 1000
}
