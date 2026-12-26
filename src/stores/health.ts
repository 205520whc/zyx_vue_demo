import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'
import {
  ageFromBirth, copyProfile, initialArchive, isArchive, memberIds, originalFor,
  type Archive, type HealthReport, type MemberId, type PersonalProfile,
} from './archive'

// Fictional fixed results. The device readings and questionnaire do not compute risk.
// The first three are the featured risks on home, in the archive and on the twin.
export const diseases = ['慢阻肺', '冠心病', '心衰', '2 型糖尿病', '慢性肾病', '脑卒中']
const samples = {
  self: { ldl: '2.51', concern: '血脂', risks: [2, 1, 0.5, 0.4, 0.3, 0.2] },
  dad: { ldl: '3.59', concern: '血脂', risks: [6, 4, 2, 1.8, 1.5, 1] },
  mom: { ldl: '3.86', concern: '血糖、血脂和血压', risks: [3, 5, 2.5, 2.2, 1.8, 1.2] },
}

export function memberFromArchive(id: MemberId, { profile, reports }: Archive) {
  const latest = reports[reports.length - 1]
  return {
    ...latest, ...samples[id], id, label: profile.label,
    name: profile.gender === '男' ? '王先生' : '王女士',
    age: ageFromBirth(profile.birthMonth), reportCount: reports.length,
  }
}

export type Member = ReturnType<typeof memberFromArchive>
export type Assessment = Pick<Member, 'height' | 'weight' | 'pressure' | 'glucose' | 'date'> & {
  answers: { question: string; answer: string }[]
}
export type Task = 'glucose' | 'pressure' | 'walk'
const storageKey = 'kangyu.health.demo.v3'
const archiveKey = (id: MemberId) => 'zyx.demo.archive.v1.' + id
const defaultChecks = () => ({
  self: { glucose: true, pressure: false, walk: false },
  dad: { glucose: false, pressure: true, walk: false },
  mom: { glucose: true, pressure: true, walk: false },
})

export const useHealthStore = defineStore('health', () => {
  const selected = ref<MemberId>('dad')
  const checks = reactive(defaultChecks())
  const archives = reactive({
    self: initialArchive('self'), dad: initialArchive('dad'), mom: initialArchive('mom'),
  })
  const seen = reactive<Partial<Record<MemberId, boolean>>>({})
  const members = computed(() => memberIds.map(id => memberFromArchive(id, archives[id])))
  const member = computed(() => members.value.find(m => m.id === selected.value)!)
  const profile = computed(() => archives[selected.value].profile)
  const reports = computed(() => archives[selected.value].reports)
  const owner = computed(() => selected.value === 'self' && member.value.label === '本人' ? '我' : member.value.label)
  const tasks = computed(() => checks[selected.value])
  const unread = computed(() => !seen[selected.value])

  function restoreSelection() {
    const saved = uni.getStorageSync(storageKey)
    if (!saved) return
    if (memberIds.includes(saved.selected)) selected.value = saved.selected
    for (const id of memberIds) {
      for (const task of ['glucose', 'pressure', 'walk'] as const) {
        const value = saved.checks?.[id]?.[task]
        if (typeof value === 'boolean') checks[id][task] = value
      }
    }
  }
  function restoreArchive(id: MemberId) {
    const saved = uni.getStorageSync(archiveKey(id))
    archives[id] = isArchive(id, saved) ? saved : initialArchive(id)
  }
  function restore() {
    restoreSelection()
    memberIds.forEach(restoreArchive)
  }
  function save() {
    uni.setStorageSync(storageKey, { selected: selected.value, checks })
  }
  function selectMember(id: MemberId) {
    selected.value = id
    save()
  }
  function toggleTask(task: Task) {
    tasks.value[task] = !tasks.value[task]
    save()
  }
  function markRead() {
    seen[selected.value] = true
  }
  function originalReport(reportId: string) {
    return originalFor(selected.value, reportId)
  }
  function commitArchive(memberId: string, next: Archive) {
    const id = selected.value
    if (memberId !== id || !isArchive(id, next)) return false
    try {
      uni.setStorageSync(archiveKey(id), next)
    } catch {
      uni.showToast({ title: '保存失败，请检查本地存储空间', icon: 'none' })
      return false
    }
    archives[id] = next
    return true
  }
  function saveProfile(memberId: string, next: PersonalProfile) {
    return commitArchive(memberId, { profile: copyProfile(next), reports: reports.value })
  }
  function saveReport(memberId: string, next: HealthReport) {
    if (!reports.value.some(r => r.id === next.id)) return false
    const updated = reports.value.map(r => r.id === next.id ? { ...next } : r)
    updated.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    return commitArchive(memberId, { profile: profile.value, reports: updated })
  }
  function notifyReport(id: MemberId) {
    seen[id] = false
  }
  function reset() {
    selected.value = 'dad'
    Object.assign(checks, defaultChecks())
    for (const id of memberIds) {
      uni.removeStorageSync(archiveKey(id))
      archives[id] = initialArchive(id)
      delete seen[id]
    }
    save()
  }

  // #ifdef H5
  window.addEventListener('storage', event => {
    if (event.key === storageKey) restoreSelection()
    const id = memberIds.find(m => event.key === archiveKey(m))
    if (id) restoreArchive(id)
  })
  // #endif
  return {
    members, member, profile, reports, owner, tasks, unread,
    restore, selectMember, toggleTask, markRead, originalReport, saveProfile, saveReport, notifyReport, reset,
  }
})
