import type { Assessment } from '@/stores/health'

export type Measurements = Omit<Assessment, 'answers'>

const quit = '以前吸，现在戒了'
const smoking = '现在还吸'
const unknown = '暂时不清楚'

export function questionsFor(who: string, habit: string) {
  const followUp = habit === quit
    ? { label: '戒烟时间', question: who + '戒烟多久了？', options: ['不到 1 年', '1–5 年', '超过 5 年', unknown] }
    : habit === smoking
      ? { label: '每天吸烟量', question: who + '平均每天吸多少支烟？', options: ['不到 10 支', '10–20 支', '超过 20 支', unknown] }
      : { label: '二手烟接触', question: who + '平时接触二手烟吗？', options: ['几乎没有', '偶尔接触', '经常接触', unknown] }

  return [
    { label: '吸烟情况', question: who + '平时吸烟吗？', options: ['从不吸烟', quit, smoking, unknown] },
    followUp,
    { label: '每周运动', question: who + '每周通常有几天运动？', options: ['很少运动', '1–2 天', '3–5 天', '6–7 天', unknown] },
  ]
}

// Stored questions include the relative's display name, which can change. Match
// by position and validate each option against the current follow-up branch.
export function savedResponses(who: string, answers: Assessment['answers']) {
  const habit = answers[0]?.answer ?? ''
  return questionsFor(who, habit).map((question, index, list) => {
    if (index === 1 && !list[0].options.includes(habit)) return ''
    const value = answers[index]?.answer
    return question.options.includes(value) ? value : ''
  })
}
