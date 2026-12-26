import { computed, reactive, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { memberIds, type MemberId } from './archive'
import { diseases, useHealthStore, type Assessment, type Member } from './health'
import { exampleReports } from './predictionSamples'
import { changeLabel, comparisonSummary, reportLabel } from '@/utils/risks'
import { metricReading } from './wearables'
import { savedResponses, type Measurements } from '@/pages/predict/questions'
import type { MetricSelection } from '@/pages/chat/metricReply'

export interface Intake {
  step: number
  choices: string[]
  fields: Measurements
  editing?: boolean
  skippedProfile?: boolean
}
export interface Prediction {
  id: string
  created: number
  member: Member
  assessment: Assessment
}
export interface Message {
  text?: string
  reply?: string
  card?: 'tasks' | 'report' | 'lab' | 'data' | 'metric' | 'answers'
  reportId?: string
  file?: { id: string; kind: 'image' | 'pdf' }
}
export interface Thread {
  id: string
  title: string
  updated: number
  messages: Message[]
  draft?: Intake
  source?: Measurements
  job?: Prediction
  metric?: MetricSelection & { date: string; reading: string; device: string; label: string }
  reportId?: string
  previousId?: string
  disease?: number
  focus?: 'lab' | 'tasks' | 'data' | 'risk'
}
interface Journal {
  threads: Thread[]
  reports: Prediction[]
  selected: string
}

const storageKey = (id: MemberId) => 'zyx.demo.agent.v1.' + id
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
const phaseTime = 1200
const measurements = ({ height, weight, date, pressure, glucose }: Member): Measurements =>
  ({ height, weight, date, pressure, glucose })

function initialJournal(member: Member): Journal {
  const { label, pressure, date, glucose } = member
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return {
    selected: '',
    reports: [],
    threads: [
      { id: uid(), title: '解读体检报告', updated: yesterday.getTime(), messages: [
        { text: '最近一次体检的血压是多少？', reply: label + '在 ' + date + ' 的体检记录中，血压为 ' + pressure + ' mmHg。这是档案中的历史数据。' },
      ] },
      { id: uid(), title: '查看空腹血糖', updated: yesterday.getTime() - 2 * 86400000, messages: [
        { text: '上次体检的空腹血糖是多少？', reply: label + '在 ' + date + ' 的空腹血糖为 ' + glucose + ' mmol/L。可以在健康档案里对比历年数据。' },
      ] },
    ],
  }
}

export const useAgentStore = defineStore('agent', () => {
  const health = useHealthStore()
  const journals = reactive({} as Record<MemberId, Journal>)
  const memberId = computed(() => health.member.id)
  const journal = computed(() => journals[memberId.value])
  const active = computed(() => journal.value.threads.find(t => t.id === journal.value.selected))
  const history = computed(() => journal.value.threads.map(t => ({
    id: t.id, title: t.title, updated: t.updated,
    status: t.job ? '预测中' : t.draft ? '待继续' : undefined,
  })).sort((a, b) => b.updated - a.updated))
  // Keep example reports separate from submitted questionnaires. They should
  // neither override saved answers nor be copied into every local conversation.
  const examples = { self: exampleReports('self'), dad: exampleReports('dad'), mom: exampleReports('mom') }
  const reports = computed(() => [...journal.value.reports, ...examples[memberId.value]]
    .sort((a, b) => b.created - a.created))
  const stage = ref(0)
  let ticker: ReturnType<typeof setInterval> | undefined
  // File paths belong to this runtime only, never to the saved journal.
  const previews = reactive<Record<string, string>>({})

  function save(id = memberId.value) {
    try {
      uni.setStorageSync(storageKey(id), journals[id])
    } catch {
      uni.showToast({ title: '本机存储空间不足，未保存对话', icon: 'none' })
    }
  }
  function restore() {
    for (const member of health.members) {
      const saved = uni.getStorageSync(storageKey(member.id))
      const validReport = (r: Prediction) => r?.member?.id === member.id && typeof r.id === 'string'
        && Number.isFinite(r.created) && Array.isArray(r.assessment?.answers)
        && Array.isArray(r.member.risks) && r.member.risks.every(Number.isFinite)
      const valid = Array.isArray(saved?.threads) && Array.isArray(saved?.reports)
      const restored: Journal = valid ? saved : initialJournal(member)
      // v1 reports and in-flight jobs contained only the first three demo
      // scores. Preserve those values and their dates, ids and conversations.
      function upgrade(report: Prediction) {
        const values = report.member.risks
        if (values.length < member.risks.length) {
          report.member.risks = values.concat(member.risks.slice(values.length))
        }
      }
      restored.reports = restored.reports.filter(validReport)
      restored.reports.forEach(upgrade)
      restored.threads = restored.threads.filter(t => t && typeof t.id === 'string' && Array.isArray(t.messages)
        && (!t.job || validReport(t.job)))
      for (const thread of restored.threads) {
        if (thread.job) upgrade(thread.job)
        if (thread.reportId === 'sample') thread.reportId = examples[member.id][0].id
        for (const msg of thread.messages) {
          if (msg.reportId === 'sample') msg.reportId = examples[member.id][0].id
        }
      }
      journals[member.id] = restored
    }
    resumeJobs()
  }
  function clearPreview(id: string) {
    // #ifdef H5
    if (previews[id]?.startsWith('blob:') && typeof URL !== 'undefined') URL.revokeObjectURL(previews[id])
    // #endif
    delete previews[id]
  }
  function reset() {
    if (ticker) clearInterval(ticker)
    ticker = undefined
    for (const key of Object.keys(previews)) clearPreview(key)
    for (const member of health.members) {
      uni.removeStorageSync(storageKey(member.id))
      journals[member.id] = initialJournal(member)
    }
  }
  function touch(thread: Thread) {
    thread.updated = Date.now()
    save()
  }
  function select(id = '') {
    const target = journal.value.threads.find(t => t.id === id)
    journal.value.selected = target?.id ?? ''
    refreshSource()
    save()
  }
  function create(title: string) {
    const item: Thread = { id: uid(), title: title.slice(0, 22), updated: Date.now(), messages: [] }
    journal.value.threads.unshift(item)
    journal.value.selected = item.id
    return journal.value.threads[0]
  }
  function rename(id: string, title: string) {
    const thread = journal.value.threads.find(t => t.id === id)
    if (!thread || !title.trim()) return
    thread.title = title.trim().slice(0, 40)
    save()
  }
  function remove(id: string) {
    const target = journal.value.threads.find(t => t.id === id)
    if (!target) return
    for (const message of target.messages) if (message.file) clearPreview(message.file.id)
    journal.value.threads = journal.value.threads.filter(t => t.id !== id)
    if (journal.value.selected === id) journal.value.selected = ''
    save()
  }
  function append(message: Message, title?: string) {
    const t = active.value ?? create(title || message.text || '健康咨询')
    if (message.card === 'data' || message.card === 'lab' || message.card === 'tasks') t.focus = message.card
    t.messages.push(message)
    touch(t)
    return t
  }
  function attach(kind: 'image' | 'pdf', path: string) {
    const id = uid()
    previews[id] = path
    append({
      file: { id, kind },
      reply: '文件仅在本次会话中预览，未上传或识别。可以查看档案里的示例报告。',
      card: 'lab',
    }, '体检报告附件')
  }
  function openMetric(key: MetricSelection['key'], day: number) {
    const reading = metricReading(memberId.value, key, day)
    const dayStamp = new Date()
    dayStamp.setDate(dayStamp.getDate() - (6 - day))
    const date = [dayStamp.getFullYear(), dayStamp.getMonth() + 1, dayStamp.getDate()].join('/')
    const title = date.slice(5) + ' 的' + reading.label
    const existing = journal.value.threads.find(t => t.metric?.key === key && t.metric.day === day
      && t.metric.date === date && !t.draft && !t.job && !t.reportId)
    if (existing) return select(existing.id)
    const t = create(title)
    t.metric = { key, day, date, reading: reading.formatted, label: reading.label,
      device: reading.source + ' · ' + date + ' ' + reading.time }
    append({ card: 'metric', reply: reading.insight + reading.description })
  }
  function findReport(id?: string) {
    return reports.value.find(r => r.id === id)
  }
  function showReport(id = reports.value[0].id, text?: string) {
    const report = findReport(id) ?? reports.value[0]
    const t = active.value ?? create(health.owner + '的风险报告 · ' + reportLabel(report, reports.value))
    if (t.reportId !== report.id) {
      delete t.previousId
      delete t.disease
    }
    t.focus = 'risk'
    t.reportId = report.id
    append({ text, card: 'report', reportId: report.id })
  }
  function openTopic(topic: 'risk' | 'tasks' | 'predict', reportId?: string) {
    if (topic === 'predict') return startPrediction(true)
    if (topic === 'tasks') {
      const previous = journal.value.threads.find(t => t.focus === 'tasks' && !t.draft && !t.job && !t.metric)
      if (previous && previous.messages[previous.messages.length - 1]?.card === 'tasks') return select(previous.id)
      select()
      append({ card: 'tasks', reply: '这是今天的健康任务，点击一项可以更新打卡进度。' }, '今日健康任务')
      return
    }
    const id = reportId || reports.value[0].id
    const existing = journal.value.threads.find(t => t.reportId === id && !t.draft && !t.job)
    if (existing) {
      existing.focus = 'risk'
      delete existing.previousId
      delete existing.disease
      select(existing.id)
      return
    }
    select()
    showReport(id)
  }
  function discussReport(id: string, context: { disease: number } | { previousId: string }) {
    const report = findReport(id)
    if (!report) return
    const label = reportLabel(report, reports.value)
    openTopic('risk', id)
    const t = active.value!
    let reply: string
    if ('disease' in context) {
      const i = context.disease
      t.disease = i
      const score = report.member.risks[i]
      const previous = reports.value[reports.value.indexOf(report) + 1]
      const delta = previous ? '，较上次' + changeLabel(score, previous.member.risks[i]) : ''
      reply = label + ' 的' + diseases[i] + '预测概率为 ' + score + '%' + delta + '。想了解这个概率的含义，还是评估所用的资料？'
    } else {
      const previous = findReport(context.previousId)
      if (!previous) return
      t.previousId = previous.id
      reply = reportLabel(previous, reports.value) + ' → ' + label + '\n' +
        comparisonSummary(report, previous, diseases.length, '与所选日期相比')
    }
    if (t.messages[t.messages.length - 1]?.reply !== reply) append({ reply })
    else save()
  }
  function startPrediction(freshThread = false, text?: string) {
    const current = active.value
    if (current?.job || current?.draft) return
    const t = !freshThread && current ? current : create(health.owner + '的慢病预测')
    const who = memberId.value === 'self' ? '您' : health.owner
    const choices = savedResponses(who, journal.value.reports[0]?.assessment.answers ?? [])
    const missing = choices.findIndex(answer => !answer)
    if (text) t.messages.push({ text })
    t.source = measurements(health.member)
    t.draft = { step: missing < 0 ? choices.length : missing, choices, fields: { ...t.source } }
    touch(t)
  }
  function updateDraft(next: Intake) {
    const t = active.value
    if (!t?.draft) return
    t.draft = next
    touch(t)
  }
  // A saved archive edit updates only fields the user hasn't overridden in this draft.
  function refreshSource() {
    const t = active.value
    if (!t?.draft || !t.source) return
    const latest = measurements(health.member)
    const draft = t.draft
    for (const key of Object.keys(latest) as (keyof Measurements)[]) {
      if (draft.fields[key] === t.source[key]) Object.assign(draft.fields, { [key]: latest[key] })
    }
    t.source = latest
    save()
  }
  function submit(assessment: Assessment) {
    const t = active.value
    if (!t?.draft || t.draft.step !== 3 || t.job) return
    t.job = {
      id: uid(), created: Date.now(), assessment,
      member: { ...health.member, risks: [...health.member.risks] },
    }
    delete t.draft
    delete t.source
    touch(t)
    resumeJobs()
  }

  // The simulated job belongs to its original family member even after switching
  // tabs, opening another chat or restoring a suspended app.
  function tick() {
    const now = Date.now()
    let running = false
    for (const id of memberIds) {
      for (const t of journals[id].threads) {
        const job = t.job
        if (!job) continue
        const phase = Math.floor(Math.max(0, now - job.created) / phaseTime)
        if (phase < 3) {
          running = true
          if (active.value === t) stage.value = phase
          continue
        }
        journals[id].reports.push(job)
        journals[id].reports.sort((a, b) => b.created - a.created)
        delete t.job
        t.reportId = job.id
        delete t.previousId
        delete t.disease
        t.focus = 'risk'
        t.messages.push({ card: 'answers', reportId: job.id }, { card: 'report', reportId: job.id })
        t.updated = job.created + 3 * phaseTime
        health.notifyReport(id)
        save(id)
      }
    }
    if (!running && ticker) {
      clearInterval(ticker)
      ticker = undefined
    }
    return running
  }
  function resumeJobs() {
    if (tick() && !ticker) ticker = setInterval(tick, 150)
  }
  restore()
  refreshSource()
  watch(() => health.member, refreshSource)
  return {
    active, history, reports, stage, previews, reset, select, rename, remove, append, attach,
    openTopic, openMetric, findReport, showReport, discussReport, startPrediction, updateDraft, submit, resumeJobs,
  }
})
