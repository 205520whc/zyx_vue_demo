import type { HealthReport } from '@/stores/archive'

export const measurements = [
  { key: 'height', label: '身高', unit: 'cm' },
  { key: 'weight', label: '体重', unit: 'kg' },
  { key: 'pressure', label: '血压', unit: 'mmHg' },
  { key: 'glucose', label: '空腹血糖', unit: 'mmol/L' },
  { key: 'tg', label: '甘油三酯', unit: 'mmol/L' },
  { key: 'a1c', label: '糖化血红蛋白', unit: '%' },
] as const

// Text fields preserve partially typed decimals without changing the saved report.
export function draftFor(report: HealthReport) {
  const [systolic, diastolic] = report.pressure.split('/')
  return {
    date: report.date,
    height: String(report.height),
    weight: String(report.weight),
    systolic,
    diastolic,
    glucose: report.glucose,
    tg: report.tg,
    a1c: report.a1c,
  }
}

export function validate(draft: ReturnType<typeof draftFor>) {
  for (const { key, label } of measurements) {
    if (key === 'pressure') {
      const { systolic, diastolic } = draft
      if (![systolic, diastolic].every(n => /^\d{1,3}$/.test(n) && Number(n) > 0)) {
        return { key, message: '请填写完整的收缩压和舒张压' }
      }
      if (Number(systolic) <= Number(diastolic)) return { key, message: '请核对收缩压与舒张压的顺序' }
    } else if (!/^\d{1,3}(\.\d{1,2})?$/.test(draft[key]) || Number(draft[key]) <= 0) {
      return { key, message: label + '需填写正数，最多保留两位小数' }
    }
  }
  return null
}
