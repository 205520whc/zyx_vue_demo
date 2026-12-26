import type { Prediction } from './agent'
import { ageFromBirth, initialArchive, type MemberId } from './archive'
import { memberFromArchive } from './health'

// The snapshot order matches diseases. These are independent examples, not
// computed from any measurements, answers or edits to the current archive.
const olderRisks = {
  dad:  [[8, 5, 2, 2.2, 1.5, 1.2], [12, 5, 3, 2.6, 1.8, 1.4]],
  mom:  [[3, 4, 3, 2.1, 1.7, 1.4], [4, 5, 3, 2.4, 1.8, 1.6]],
  self: [[2.5, 1, 0.5, 0.5, 0.4, 0.2], [3, 1.5, 0.6, 0.6, 0.4, 0.3]],
}

export function exampleReports(id: MemberId): Prediction[] {
  const archive = initialArchive(id)
  const person = memberFromArchive(id, archive)
  // On devices with an earlier clock, keep the samples before new assessments.
  const today = new Date()
  const year = Math.min(2026, today.getFullYear() - Number(today.getMonth() < 11 || today.getDate() <= 20))
  return [[12, 20], [9, 15], [6, 10]].map(([month, day], i) => {
    const at = new Date(year, month - 1, day, 9, 30)
    const age = ageFromBirth(archive.profile.birthMonth, at)
    const source = archive.reports[archive.reports.length - 1 - i]
    const { height, weight, date, pressure, glucose } = source
    const risks = i === 0 ? person.risks : olderRisks[id][i - 1]
    return {
      id: 'sample-' + id + '-' + month,
      created: at.getTime(),
      member: { ...person, ...source, id, age, risks },
      assessment: { height, weight, date, pressure, glucose, answers: [] },
    }
  })
}
