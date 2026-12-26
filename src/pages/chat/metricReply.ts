import { formatMetric, metricReading, type MetricKey } from '@/stores/wearables'

export interface MetricSelection {
  key: MetricKey
  day: number
}

// Match specific measurements before generic words like “心率” and “睡眠”.
const keywords: [MetricKey, RegExp][] = [
  ['hrv', /心率变异|HRV/i],
  ['resting', /静息|静止心率|安静心率/],
  ['respiration', /呼吸/],
  ['temperature', /皮温|体温|温度/],
  ['distance', /距离|公里|里程|走了多远|走多远/],
  ['calories', /消耗|热量|卡路里|千卡/],
  ['exercise', /锻炼|运动时长|运动多久|运动了/],
  ['steps', /步数|走了|几步|多少步/],
  ['oxygen', /血氧/],
  ['pulse', /心率|心跳/],
  ['sleep', /睡|休息/],
]

export function metricReply(memberId: string, text: string, context?: MetricSelection) {
  const requested = keywords.find(([, pattern]) => pattern.test(text))?.[0]
  const key = requested ?? context?.key
  if (!key) return
  const selected = context?.day ?? 6
  const comparing = /比|对照|差别|差异|相差/.test(text)
  const target = /昨天|昨日/.test(text) ? 5 : /前天/.test(text) ? 4 : /今天|今日|昨晚/.test(text) ? 6 : undefined
  const day = comparing ? selected : target ?? selected
  const mentionsRest = /静息|静止心率|安静心率/.test(text)
  const mentionsPulse = /当前心率|实时心率|最近心率|当日心率/.test(text)
  if ((mentionsRest && mentionsPulse)
    || ((comparing || /区别|不同/.test(text)) &&
      ((context?.key === 'resting' && mentionsPulse) || (context?.key === 'pulse' && mentionsRest)))) {
    const rest = metricReading(memberId, 'resting', day)
    const pulse = metricReading(memberId, 'pulse', day)
    return `${rest.date}的静息心率为 ${rest.formatted}，${pulse.time} 的心率为 ${pulse.formatted}。${rest.description}`
  }
  const reading = metricReading(memberId, key, day)
  const { label, date, formatted, history, source, time, description, insight } = reading
  const summary = `${date}的${label}为 ${formatted}。`

  if (/来源|设备|来自|测的|怎么测|同步/.test(text)) {
    return `${date} ${time} 的${label}来自${source}，读数为 ${formatted}。这是本地模拟数据。`
  }
  if (/趋势|一周|七天|7\s*天|平均|波动/.test(text)) {
    const low = formatMetric(key, Math.min(...history))
    const high = formatMetric(key, Math.max(...history))
    return `近 7 天的${label}平均为 ${reading.averageText}，最低 ${low}，最高 ${high}。${insight}`
  }
  if (comparing || /前一天|后一天/.test(text)) {
    const otherDay = /后一天/.test(text) ? day + 1 : target ?? day - 1
    if (otherDay < 0 || otherDay > 6) return summary + '目前只有近 7 天的记录。'
    if (otherDay !== day) {
      const other = metricReading(memberId, key, otherDay)
      const delta = Number((reading.value - other.value).toFixed(1))
      const unit = key === 'oxygen' ? '个百分点' : reading.unit
      const change = delta === 0 ? '持平' : (delta > 0 ? '高' : '低') + ' ' + Math.abs(delta) + ' ' + unit
      return `${summary}与${other.date}的 ${other.formatted} 相比，${date}${change}。`
    }
  }
  if (/意思|是什么|解读|介绍|含义|怎么看|体温|区别|为什么/.test(text)) return summary + description + insight
  if (requested || /读数|多少|记录|数据|怎样|怎么样|今天|昨天|前天|指标/.test(text)) {
    return `${source}在${date} ${time} 记录的${label}为 ${formatted}。${insight}`
  }
}
