export interface PersonalProfile {
  label: string
  gender: '男' | '女'
  birthMonth: string
  conditions: string[]
  medications: string
  allergies: string
  familyHistory: string
}

export interface HealthReport {
  id: string
  date: string
  height: number
  weight: number
  pressure: string
  glucose: string
  tg: string
  a1c: string
}

export interface Archive {
  profile: PersonalProfile
  reports: HealthReport[]
}

export function ageFromBirth(birthMonth: string) {
  const [year, month] = birthMonth.split('-').map(Number)
  const now = new Date()
  return now.getFullYear() - year - Number(now.getMonth() + 1 < month)
}

export const memberIds = ['self', 'dad', 'mom'] as const
export type MemberId = typeof memberIds[number]

// Static originals for the demo. Dates can be edited, so report IDs are independent of edited dates.
const originals: Record<MemberId, Archive> = {
  self: {
    profile: {
      label: '本人', gender: '男', birthMonth: '1993-03', conditions: ['无'],
      medications: '无', allergies: '无', familyHistory: '高血压',
    },
    reports: [
      { id: 'self-2017', date: '2017-06-20', height: 178, weight: 68, pressure: '115/74', glucose: '5.0', tg: '1.35', a1c: '5.0' },
      { id: 'self-2018', date: '2018-06-14', height: 178, weight: 70, pressure: '116/75', glucose: '5.1', tg: '1.42', a1c: '5.1' },
      { id: 'self-2019', date: '2019-06-28', height: 178, weight: 72, pressure: '118/76', glucose: '5.3', tg: '1.84', a1c: '5.2' },
    ],
  },
  dad: {
    profile: {
      label: '爸爸', gender: '男', birthMonth: '1964-05', conditions: ['高血压', '血脂异常'],
      medications: '暂不清楚', allergies: '青霉素', familyHistory: '2 型糖尿病',
    },
    reports: [
      { id: 'dad-2017', date: '2017-10-16', height: 172, weight: 68, pressure: '126/78', glucose: '5.2', tg: '1.62', a1c: '5.4' },
      { id: 'dad-2018', date: '2018-10-12', height: 172, weight: 69, pressure: '128/80', glucose: '5.4', tg: '1.84', a1c: '5.5' },
      { id: 'dad-2019', date: '2019-10-18', height: 172, weight: 70, pressure: '132/82', glucose: '5.6', tg: '2.05', a1c: '5.7' },
    ],
  },
  mom: {
    profile: {
      label: '妈妈', gender: '女', birthMonth: '1968-09', conditions: ['高血压'],
      medications: '暂不清楚', allergies: '无', familyHistory: '',
    },
    reports: [
      { id: 'mom-2017', date: '2017-04-07', height: 163, weight: 60, pressure: '134/82', glucose: '5.9', tg: '1.88', a1c: '5.6' },
      { id: 'mom-2018', date: '2018-04-18', height: 163, weight: 61, pressure: '138/85', glucose: '6.3', tg: '2.06', a1c: '5.9' },
      { id: 'mom-2019', date: '2019-04-17', height: 163, weight: 62, pressure: '142/88', glucose: '6.7', tg: '2.45', a1c: '6.1' },
    ],
  },
}

export function originalFor(owner: MemberId, reportId?: string) {
  const reports = originals[owner].reports
  const report = reportId === undefined ? reports[reports.length - 1] : reports.find(r => r.id === reportId)
  return report && { ...report }
}

export function copyProfile(profile: PersonalProfile): PersonalProfile {
  return { ...profile, conditions: [...profile.conditions] }
}

export function initialArchive(owner: MemberId): Archive {
  const { profile, reports } = originals[owner]
  return { profile: copyProfile(profile), reports: reports.map(r => ({ ...r })) }
}

export function isArchive(owner: MemberId, value: Archive | undefined): value is Archive {
  const p = value?.profile
  const reports = value?.reports
  if (!p || !Array.isArray(reports) || reports.length !== originals[owner].reports.length) return false
  return typeof p.label === 'string' && !!p.label.trim() && ['男', '女'].includes(p.gender)
    && /^\d{4}-(0[1-9]|1[0-2])$/.test(p.birthMonth) && ageFromBirth(p.birthMonth) >= 0
    && Array.isArray(p.conditions) && p.conditions.every(c => typeof c === 'string')
    && [p.medications, p.allergies, p.familyHistory].every(v => typeof v === 'string')
    && originals[owner].reports.every(original => reports.some(r =>
      r?.id === original.id && /^\d{4}-\d{2}-\d{2}$/.test(r.date)
      && Number.isFinite(r.height) && Number.isFinite(r.weight)
      && [r.pressure, r.tg, r.a1c, r.glucose].every(v => typeof v === 'string'),
    ))
}
