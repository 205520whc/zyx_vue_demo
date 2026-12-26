export const coreMetrics = ['sleep', 'oxygen', 'pulse'] as const
export const activityMetrics = ['steps', 'distance', 'calories', 'exercise'] as const
export const bodyMetrics = ['resting', 'hrv', 'respiration', 'temperature'] as const
export const metricKeys = [...coreMetrics, ...activityMetrics, ...bodyMetrics] as const
export type MetricKey = typeof metricKeys[number]
export function isMetricKey(value: unknown): value is MetricKey {
  return typeof value === 'string' && metricKeys.some(key => key === value)
}

interface MetricInfo {
  label: string
  source: '智能手表' | '智能戒指'
  unit: string
  color: string
  description: string
}
const info: Record<MetricKey, MetricInfo> = {
  sleep: {
    label: '睡眠', source: '智能戒指', unit: '分钟', color: '#7053ef',
    description: '按醒来的日期记录前一晚的睡眠，时长包括深睡和浅睡。',
  },
  oxygen: {
    label: '血氧', source: '智能手表', unit: '%', color: '#197fff',
    description: '显示手表当天最近一次同步的血氧饱和度，按百分比记录。',
  },
  pulse: {
    label: '心率', source: '智能手表', unit: '次/分', color: '#ff535b',
    description: '显示当天最近一次测量的心率，静息心率则取自安静休息时的记录。',
  },
  steps: {
    label: '活动步数', source: '智能手表', unit: '步', color: '#00a365',
    description: '从零点到同步时刻累计的步数。趋势图比较每天相同时段的记录。',
  },
  distance: {
    label: '步行距离', source: '智能手表', unit: '公里', color: '#197fff',
    description: '从零点到同步时刻累计的步行距离。趋势图比较每天相同时段的记录。',
  },
  calories: {
    label: '活动消耗', source: '智能手表', unit: '千卡', color: '#ff801a',
    description: '手表估算的活动消耗，不含静息消耗。趋势图比较每天截至同步时刻的累计值。',
  },
  exercise: {
    label: '锻炼时长', source: '智能手表', unit: '分钟', color: '#09a949',
    description: '从零点到同步时刻手表记录的锻炼分钟数。趋势图比较每天相同时段的记录。',
  },
  resting: {
    label: '静息心率', source: '智能手表', unit: '次/分', color: '#ff555d',
    description: '静息心率来自安静休息时的记录，当前心率是手表最近一次测量的读数。',
  },
  hrv: {
    label: '心率变异性', source: '智能戒指', unit: 'ms', color: '#9561ed',
    description: '心率变异性（HRV）描述相邻心跳时间间隔的变化。这里展示睡眠期间的平均值，单位为毫秒。',
  },
  respiration: {
    label: '夜间呼吸频率', source: '智能戒指', unit: '次/分', color: '#00a798',
    description: '戒指估算的睡眠期间每分钟平均呼吸次数，按醒来的日期记录。',
  },
  temperature: {
    label: '皮温变化', source: '智能戒指', unit: '℃', color: '#f87916',
    description: '夜间皮肤温度与个人基线的差值。正值表示高于基线，负值表示低于基线，不能当作体温读数。',
  },
}

// Seven fictional snapshots, oldest first. Activity is cumulative to the same time each day.
// Sleep is in minutes. Temperature is a signed deviation from the wearer's own baseline.
type Week = [number, number, number, number, number, number, number]
type WearableWeek = Record<`${MetricKey}History`, Week> & {
  deepHistory: Week
  sleepTime: string
  oxygenTime: string
  pulseTime: string
}
const samples: Record<string, WearableWeek> = {
  dad: {
    sleepHistory: [408, 422, 399, 428, 430, 416, 436],
    deepHistory: [82, 79, 73, 90, 81, 78, 89],
    oxygenHistory: [97, 98, 97, 98, 99, 97, 98],
    pulseHistory: [69, 73, 68, 71, 74, 77, 72],
    stepsHistory: [2480, 3240, 2810, 4120, 3560, 3050, 3680],
    distanceHistory: [1.8, 2.3, 2, 2.9, 2.5, 2.2, 2.6],
    caloriesHistory: [106, 132, 124, 178, 149, 135, 156],
    exerciseHistory: [12, 21, 19, 34, 25, 17, 24],
    restingHistory: [64, 62, 65, 63, 62, 63, 62],
    hrvHistory: [34, 37, 31, 35, 40, 36, 38],
    respirationHistory: [15.2, 15, 15.6, 15.4, 14.7, 15.2, 15],
    temperatureHistory: [-0.1, 0, 0.2, 0.1, -0.2, 0.1, 0.2],
    sleepTime: '07:12', oxygenTime: '09:32', pulseTime: '09:38',
  },
  mom: {
    sleepHistory: [450, 425, 430, 472, 434, 442, 461],
    deepHistory: [90, 88, 94, 108, 103, 95, 102],
    oxygenHistory: [98, 99, 98, 98, 97, 98, 99],
    pulseHistory: [70, 71, 75, 71, 68, 72, 69],
    stepsHistory: [2930, 3420, 2480, 2870, 3190, 2540, 2914],
    distanceHistory: [1.9, 2.3, 1.6, 1.9, 2.1, 1.7, 1.9],
    caloriesHistory: [114, 128, 98, 105, 123, 102, 116],
    exerciseHistory: [18, 27, 12, 17, 23, 16, 21],
    restingHistory: [62, 63, 64, 62, 60, 63, 61],
    hrvHistory: [39, 42, 36, 43, 45, 41, 44],
    respirationHistory: [14.8, 14.4, 15, 14.6, 14.9, 14.5, 14.7],
    temperatureHistory: [0.1, 0.2, -0.1, 0.1, -0.2, 0, -0.1],
    sleepTime: '06:51', oxygenTime: '09:12', pulseTime: '09:27',
  },
  self: {
    sleepHistory: [388, 370, 421, 434, 401, 425, 404],
    deepHistory: [78, 70, 83, 87, 80, 82, 75],
    oxygenHistory: [99, 98, 99, 97, 98, 99, 97],
    pulseHistory: [64, 68, 61, 66, 67, 63, 65],
    stepsHistory: [1540, 1020, 1930, 2300, 1680, 2060, 1476],
    distanceHistory: [1.2, 0.8, 1.5, 1.8, 1.3, 1.6, 1.1],
    caloriesHistory: [74, 53, 92, 105, 83, 98, 71],
    exerciseHistory: [9, 5, 14, 17, 12, 16, 10],
    restingHistory: [55, 58, 53, 56, 57, 54, 56],
    hrvHistory: [53, 49, 57, 62, 51, 56, 54],
    respirationHistory: [13.8, 14.1, 13.5, 13.7, 14, 13.6, 13.9],
    temperatureHistory: [-0.2, 0.1, 0, 0.3, 0.1, -0.1, 0],
    sleepTime: '07:50', oxygenTime: '09:21', pulseTime: '09:35',
  },
}

export function wearableFor(memberId: string) {
  const week = samples[memberId] ?? samples.dad
  return {
    ...week,
    sleep: week.sleepHistory[6], deep: week.deepHistory[6],
    oxygen: week.oxygenHistory[6], pulse: week.pulseHistory[6],
    steps: week.stepsHistory[6], temperature: week.temperatureHistory[6],
  }
}

export function metricDate(day: number) {
  if (day === 6) return '今天'
  const date = new Date()
  date.setDate(date.getDate() - (6 - day))
  return (date.getMonth() + 1) + '/' + date.getDate()
}

export function duration(minutes: number) {
  return Math.floor(minutes / 60) + '时' + minutes % 60 + '分'
}

function numberText(key: MetricKey, value: number) {
  if (key === 'steps') return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  if (key === 'temperature') return (value > 0 ? '+' : '') + value.toFixed(1)
  return String(value)
}

export function formatMetric(key: MetricKey, value: number) {
  if (key === 'sleep') return duration(value)
  return numberText(key, value) + (key === 'oxygen' ? '' : ' ') + info[key].unit
}

function compareWeek(key: MetricKey, value: number, average: number, date: string) {
  const sleep = key === 'sleep'
  const when = sleep && date === '今天' ? '昨晚' : date
  const period = sleep ? '近 7 晚' : '近 7 天'
  const delta = Number((value - average).toFixed(1))
  if (delta === 0) return when + '与' + period + '平均值持平。'
  const quantity = sleep || activityMetrics.some(k => k === key)
  const more = quantity ? '多' : '高'
  const less = quantity ? '少' : '低'
  const unit = key === 'oxygen' ? '个百分点' : info[key].unit
  return when + '比' + period + '平均值' + (delta > 0 ? more : less) + ' ' + Math.abs(delta) + ' ' + unit + '。'
}

export function metricReading(memberId: string, key: MetricKey, day = 6) {
  const week = samples[memberId] ?? samples.dad
  const meta = info[key]
  const time = key === 'oxygen' ? week.oxygenTime : meta.source === '智能戒指' ? week.sleepTime : week.pulseTime
  const history = week[`${key}History` as const]
  const index = Number.isInteger(day) && day >= 0 && day < history.length ? day : 6
  const value = history[index]
  const date = metricDate(index)
  const mean = history.reduce((sum, n) => sum + n, 0) / history.length
  const average = key === 'sleep' || key === 'steps' ? Math.round(mean) : Number(mean.toFixed(1))
  return {
    ...meta, key, time, history, date, value,
    number: numberText(key, value), formatted: formatMetric(key, value),
    averageText: formatMetric(key, average), insight: compareWeek(key, value, average, date),
  }
}
