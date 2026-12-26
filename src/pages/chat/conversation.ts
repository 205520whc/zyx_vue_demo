import { computed } from 'vue'
import { diseases, useHealthStore } from '@/stores/health'
import { useAgentStore, type Intake } from '@/stores/agent'
import { wearableFor } from '@/stores/wearables'
import { questionsFor } from '../predict/questions'
import { reportLabel, riskPopulation } from '@/utils/risks'
import { metricReply } from './metricReply'

const assessmentQuestion = /用了哪些|用的什么|根据什么|哪些资料|评估资料|预测依据/
const comparisonQuestion = /和上次比|上次对比|上次相比|两期变化/

function duration(minutes: number) {
  return Math.floor(minutes / 60) + ' 小时 ' + minutes % 60 + ' 分钟'
}

// Only map unambiguous demo answers to the options. Never submit a report by text.
function typedAnswer(input: string, draft: Intake): Intake | undefined {
  const { step } = draft
  const choices = [...draft.choices]
  const question = questionsFor('', choices[0])[step]
  if (!question) return
  const text = input.replace(/[。！!\s]/g, '').replace(/[~至-]/g, '–')
  let index = question.options.findIndex(option => option.replace(/\s/g, '') === text)
  if (index === -1) {
    if (/^(不知道|不清楚|不确定|不了解|跳过)$/.test(text)) index = question.options.length - 1
    else if (step === 0) {
      if (/戒了|戒烟了|已经戒|以前吸|已戒/.test(text)) index = 1
      else if (/^(我爸|我妈|爸爸|妈妈|我|他|她)?(从不|没|从来不|不)(吸烟?|抽烟?)$/.test(text)) index = 0
      else if (/^(我爸|我妈|爸爸|妈妈|我|他|她)?(现在|还|仍在)?(吸烟?|抽烟?)$/.test(text)) index = 2
    } else if (question.label === '二手烟接触') {
      if (/^(没有|不接触|基本没有)$/.test(text)) index = 0
      if (text === '偶尔') index = 1
      if (text === '经常') index = 2
    } else {
      const match = text.match(/^(?:已?戒烟?了?|每天|一周|每周|大概|运动)?([0-9]{1,2}|[一二两三四五六七八九十])(年|支|天)$/)
      if (match) {
        const n = /^[0-9]/.test(match[1]) ? Number(match[1]) : '零一二三四五六七八九十'.indexOf(match[1].replace('两', '二'))
        if (question.label === '戒烟时间' && match[2] === '年' && n > 0) index = n > 5 ? 2 : 1
        if (question.label === '每天吸烟量' && match[2] === '支' && n > 0) index = n < 10 ? 0 : n <= 20 ? 1 : 2
        if (step === 2 && match[2] === '天' && n >= 0 && n <= 7) index = n < 1 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3
      }
    }
  }
  const answer = question.options[index]
  if (!answer) return
  if (step === 0 && choices[0] !== answer) choices[1] = ''
  choices[step] = answer
  const missing = choices.findIndex(value => !value)
  return { ...draft, choices, step: draft.editing ? step + 1 : missing < 0 ? choices.length : missing }
}

export function useConversation() {
  const store = useHealthStore()
  const agent = useAgentStore()
  const thread = computed(() => agent.active)
  const selection = computed(() => thread.value?.metric)
  const who = computed(() => store.member.id === 'self' ? '您' : store.member.label)
  const device = computed(() => wearableFor(store.member.id))
  const currentReport = computed(() => agent.findReport(thread.value?.reportId) ?? agent.reports[0])
  const risks = computed(() => currentReport.value.member.risks)
  const prompts = computed(() => {
    const t = thread.value
    if (!t || t.draft || t.job) return []
    if (t.focus === 'risk') {
      const hint = t.disease !== undefined ? [diseases[t.disease] + '概率是什么意思？'] : []
      return [...hint, '用了哪些数据？', t.previousId ? '查看两期变化' : '和上次比呢？']
    }
    if (t.focus === 'lab') return ['对比历年血糖', '历年血压变化', '慢病预测']
    if (t.focus === 'data') return ['最近睡得怎么样？', '近 7 天步数趋势', '血氧和心率']
    if (t.metric) return ['近 7 天趋势', '数据来源', t.metric.day ? '和前一天比' : '和后一天比', '今日任务']
    return ['今日任务', '昨晚睡眠', '血氧和心率', '解读风险报告']
  })

  function describeRisk(text: string) {
    const values = risks.value
    const percent = text.match(/(\d+(?:\.\d+)?)\s*[%％]/)
    let i = diseases.findIndex(name => text.replace(/\s/g, '').includes(name.replace(/\s/g, '')))
    if (i < 0 && /糖尿病/.test(text)) i = diseases.indexOf('2 型糖尿病')
    const focus = thread.value?.disease
    if (i < 0 && focus !== undefined && (!percent || values[focus] === Number(percent[1]))) i = focus
    if (i < 0 && percent) i = values.indexOf(Number(percent[1]))
    if (i < 0) {
      const summary = diseases.map((name, j) => name + ' ' + values[j] + '%')
      return who.value + '未来 3 年的发病概率示例为' + summary.join('、') + '。各项概率不能相加，也不能用于诊断。'
    }
    const group = riskPopulation(values[i])
    const count = Math.round(group * values[i] / 100)
    return '举个例子，' + group + ' 位情况相似的人中，约有 ' + count + ' 位可能在未来 3 年内患' + diseases[i] + '。这是 ' + values[i] + '% 的示例含义，不能确定个人是否会发病。'
  }
  function compareReports() {
    const index = agent.reports.findIndex(item => item.id === currentReport.value?.id)
    const previous = agent.findReport(thread.value?.previousId) ?? (index >= 0 ? agent.reports[index + 1] : undefined)
    if (!previous) return '这是最早的一份报告，暂无上次评估。您可以在完整报告中点击“与下次对比”，查看后一次的变化。'
    const changes = diseases.map((name, i) => name + ' ' + previous.member.risks[i] + '% → ' + risks.value[i] + '%')
    return reportLabel(previous, agent.reports) + ' → ' + reportLabel(currentReport.value, agent.reports) +
      '\n' + changes.join('\n') + '\n以上为模拟数据，不能反映实际风险变化。'
  }
  function sampleReply(text: string) {
    if (text === '健康咨询') {
      return '想了解' + who.value + '的哪方面情况？我可以帮您看历年体检、睡眠和心率变化，也能带您做一次慢病风险预测。'
    }
    if (/头晕|不适|难受|疼|痛|用药|吃药|诊断|怎么办|正常吗/.test(text)) {
      return '这是模拟对话，无法判断症状或提供用药指导。如果感到不适，请及时就医。'
    }
    if (assessmentQuestion.test(text)) {
      const info = currentReport.value.assessment
      const details = '身高 ' + info.height + ' cm、体重 ' + info.weight + ' kg、' + info.date +
        ' 的血压 ' + info.pressure + ' mmHg、空腹血糖 ' + info.glucose + ' mmol/L'
      if (!info.answers.length) return '这份报告的示例资料包括' + details + '。概率为预设值，没有调用真实模型。'
      return '确认的资料含' + details + '及生活习惯。演示概率为预设值。'
    }
    if (/血糖|血压|测糖/.test(text)) {
      if (/历年|往年|变化|趋势|对比/.test(text)) {
        const sugar = /血糖/.test(text)
        return (sugar ? '历年空腹血糖（mmol/L）' : '历年血压（mmHg）') + '\n' +
          store.reports.map(r => r.date + '　' + (sugar ? r.glucose : r.pressure)).join('\n')
      }
      const fields = thread.value?.focus === 'risk' && currentReport.value ? currentReport.value.assessment : store.member
      return who.value + '在 ' + fields.date + ' 的体检记录中，血压为 ' + fields.pressure + ' mmHg，空腹血糖为 ' + fields.glucose + ' mmol/L。'
    }
    if (comparisonQuestion.test(text)) return compareReports()
    if (/风险|报告|概率|慢阻肺|冠心病|心衰|糖尿病|慢性肾病|脑卒中|预测/.test(text) ||
        (thread.value?.focus === 'risk' && /意思|含义/.test(text)) ||
        ((!selection.value || thread.value?.focus === 'risk') && /[%％]/.test(text))) return describeRisk(text)
    const data = device.value
    if (!selection.value && /昨晚睡眠|睡得怎么样|^睡眠$/.test(text)) {
      const average = Math.round(data.sleepHistory.reduce((sum, n) => sum + n, 0) / data.sleepHistory.length)
      return '智能戒指显示，' + who.value + '昨晚睡了 ' + duration(data.sleep) + '，其中深睡 ' + duration(data.deep) + '。近 7 晚平均睡眠时长为 ' + duration(average) + '。'
    }
    if (/血氧和心率|心率和血氧/.test(text) || (!selection.value && text === '手表')) {
      return who.value + '的手表今天 ' + data.oxygenTime + ' 记录到血氧 ' + data.oxygen + '%，' + data.pulseTime + ' 记录到心率 ' + data.pulse + ' 次/分。以上是已同步的示例读数。'
    }
    const reply = metricReply(store.member.id, text, selection.value)
    if (reply) return reply
    if (/食谱|吃|餐|菜/.test(text)) {
      return '给您一份家常食谱参考。\n早餐 · 燕麦粥、鸡蛋和小番茄\n午餐 · 杂粮饭、清蒸鲈鱼和菜心\n晚餐 · 小米饭、香菇豆腐和西兰花'
    }
    if (selection.value) return '我可以解读这项记录。试试问我“近 7 天趋势怎么样”或“数据来自什么设备”。'
    return '我是小亦 AI。演示中可以查看' + who.value + '的健康记录。试试问“最近睡得怎么样”或“帮我预测慢病风险”。'
  }

  function ask(text: string) {
    const t = thread.value
    const owner = store.member.id
    if ((/爸爸|父亲|我爸|老爸/.test(text) && owner !== 'dad') || (/妈妈|母亲|我妈|老妈/.test(text) && owner !== 'mom')) {
      agent.append({ text, reply: '当前是' + store.member.label + '的对话。请先在顶部切换家人，再查看对应的健康资料。' })
      return
    }
    if (t?.job) {
      uni.showToast({ title: '正在生成报告，请稍候', icon: 'none' })
      return
    }
    if (t?.draft) {
      const draft = t.draft
      if (!draft.step && /^(暂时)?跳过$/.test(text) && !draft.skippedProfile) {
        agent.updateDraft({ ...draft, skippedProfile: true })
        return
      }
      const answer = typedAnswer(text, draft)
      if (answer) { agent.updateDraft(answer); return }
      if (/确认|开始预测|提交|同意/.test(text) && draft.step === 3) {
        uni.showToast({ title: '请核对资料并在卡片中确认', icon: 'none' })
        return
      }
    }
    if (t?.focus === 'risk' && (assessmentQuestion.test(text) || comparisonQuestion.test(text))) {
      agent.append({ text, reply: sampleReply(text) })
    } else if (/风险报告|预测报告|评估报告/.test(text)) {
      agent.showReport(t?.focus === 'risk' && !/最新/.test(text) ? t.reportId : undefined, text)
    } else if (!t?.draft && !/报告|结果|上次|解读|意思/.test(text) &&
        /预测|评估|(?:以后|将来|未来).*(风险|会得|会患|得什么)|容易得什么病/.test(text)) {
      agent.startPrediction(false, text === '慢病预测' ? undefined : text)
    } else if (/任务|打卡|清单/.test(text)) {
      agent.append({ text, card: 'tasks' }, '今日健康任务')
    } else if (/报告解读|体检报告|体检单|体检数据/.test(text)) {
      const m = store.member
      agent.append({ text, card: 'lab', reply: who.value + '的档案中有 ' + m.reportCount + ' 份体检报告。最近一份是 ' + m.date +
        '，血压 ' + m.pressure + ' mmHg，空腹血糖 ' + m.glucose + ' mmol/L。可以对比历年数据，也可以添加报告附件。' }, '解读体检报告')
    } else if (text === '数据分析') {
      agent.append({ text, card: 'data', reply: who.value + '昨晚睡了 ' + duration(device.value.sleep) +
        '，今天已走 ' + device.value.steps + ' 步。想看哪项数据的变化？' }, '穿戴数据分析')
    } else {
      agent.append({ text, reply: sampleReply(text) })
    }
  }
  return { ask, prompts, thread }
}
