import type { Prediction } from '@/stores/agent'
import type { Assessment, Member } from '@/stores/health'

export function reportFields(member: Member, assessment: Assessment | null) {
  const info = assessment ?? member
  return [
    { label: '年龄', value: member.age + ' 岁' },
    { label: '身高', value: info.height + ' cm' },
    { label: '体重', value: info.weight + ' kg' },
    { label: '检查日期', value: info.date },
    { label: '血压', value: info.pressure + ' mmHg' },
    { label: '空腹血糖', value: info.glucose + ' mmol/L' },
  ]
}

// #ifdef H5
import { diseases } from '@/stores/health'
import { changeLabel, reportDate, reportTime, riskColors } from './risks'

let generating = false
const stamp = (created: number) => reportDate(created) + ' ' + reportTime(created)

// Render with local Chinese fonts so the PDF does not need a remote font service.
function drawPage(title: string, member: Member, assessment: Assessment | null, created: number, previous?: Prediction) {
  const page = document.createElement('canvas')
  page.width = 595 * 3
  page.height = 842 * 3
  const ctx = page.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.scale(3, 3)
  ctx.textBaseline = 'middle'

  const ink = '#183337'
  const teal = '#008474'
  const muted = '#557074'
  const line = '#dbe8e7'
  const rect = (x: number, y: number, width: number, height: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }
  const text = (value: string, x: number, y: number, size = 12, color = ink, weight = 400, right = false, maxWidth = 511) => {
    ctx.fillStyle = color
    ctx.textAlign = right ? 'right' : 'left'
    ctx.font = weight + ' ' + size + 'px -apple-system, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
    ctx.fillText(value, x, y, maxWidth)
  }
  const section = (number: string, label: string, note: string, y: number) => {
    text(number, 42, y, 12, teal, 700)
    text(label, 72, y, 16, ink, 600)
    text(note, 553, y, 11, muted, 400, true)
  }

  rect(0, 0, 595, 842, '#ffffff')
  rect(0, 0, 595, 7, teal)
  text('正亦歆 · 慢病预测', 42, 42, 13, teal, 600)
  text('模拟报告    ' + stamp(created), 553, 42, 11, muted, 400, true)
  text(title, 42, 85, 28, ink, 700)
  text(member.name + '（' + member.label + '）', 553, 86, 14, ink, 500, true, 205)
  rect(42, 115, 511, 1, line)

  const population = member.risks.every(Number.isInteger) ? 100 : 1000
  const scale = Math.max(10, Math.ceil(Math.max(...member.risks) / 10) * 10)
  section('01', '未来 3 年发病风险', previous ? '两次评估的变化量以百分点表示' : '条形图范围 0–' + scale + '%', 145)
  text('评估项目', 42, 174, 11, muted)
  if (previous) {
    text(stamp(previous.created), 270, 174, 11, muted, 400, true)
    text(stamp(created), 411, 174, 11, muted, 400, true)
    text('变化', 553, 174, 11, muted, 400, true)
  } else {
    text('示例概率', 363, 174, 11, muted, 400, true)
    text('每 ' + population + ' 人中预计发病人数', 553, 174, 11, muted, 400, true)
  }
  diseases.forEach((disease, index) => {
    const score = member.risks[index]
    const y = 199 + index * 27
    text(disease, 42, y, 13, ink, 600)
    if (previous) {
      const from = previous.member.risks[index]
      text(from + '%', 270, y, 14, muted, 500, true)
      text(score + '%', 411, y, 15, riskColors[index], 700, true)
      text(changeLabel(score, from), 553, y, 12, ink, 500, true)
    } else {
      rect(130, y - 4, 170, 8, '#ebf0f1')
      rect(130, y - 4, 170 * score / scale, 8, riskColors[index])
      text(score + '%', 363, y, 15, riskColors[index], 700, true)
      text('约 ' + Math.round(population * score / 100) + ' 人', 553, y, 13, ink, 500, true)
    }
  })
  rect(42, 355, 511, 1, line)

  const confirmed = !!assessment?.answers.length
  section('02', '本次评估资料', confirmed ? '已核对' : '示例档案', 381)
  rect(42, 402, 511, 105, '#f3f8f8')
  rect(58, 454, 479, 1, line)
  reportFields(member, assessment).forEach(({ label, value }, i) => {
    const x = 58 + (i % 3) * 168
    const y = 418 + Math.floor(i / 3) * 52
    text(label, x, y, 11, muted)
    text(value, x, y + 20, 14, ink, 600)
  })

  if (confirmed && assessment) {
    section('03', '问答记录', '本次确认的回答', 534)
    assessment.answers.forEach(({ question, answer }, index) => {
      const y = 563 + index * 26
      text(question, 43, y, 12, muted, 400, false, 295)
      text(answer, 553, y, 12, ink, 600, true, 196)
      rect(42, y + 13, 511, 1, line)
    })
  } else {
    section('03', '继续完善资料', '', 534)
    text('当前报告展示家庭档案中的示例数据。', 43, 565)
    text('在首页点击“开始新的 AI 预测”，跟随小亦 AI 填写资料，确认后可在此查看问答记录。', 43, 594)
  }

  rect(42, 650, 511, 67, '#e4f5f2')
  text('小亦 AI 解读', 58, 670, 12, teal, 600)
  text(previous ? '变化量是本次与所选日期的概率之差。示例变化不代表实际健康状况的变化。' :
    '预计人数基于情况相似的人群，无法确定某个人是否会发病。各项概率不能相加。', 58, 695, 11)
  rect(42, 731, 511, 51, '#fff6e7')
  text('仅供产品演示', 58, 748, 11, '#925713', 600)
  text('以上概率为预设示例，未调用真实预测模型，不能作为诊断或治疗依据。', 58, 768, 11, '#80521e')
  text('正亦歆 · 家庭健康档案', 42, 807, 10, muted)
  text('1  /  1', 553, 807, 10, muted, 400, true)
  return page
}

async function savePdf(member: Member, assessment: Assessment | null, created: number, previous?: Prediction) {
  const { PDFDocument, PageSizes } = await import('./pdf')
  const title = previous ? '慢病风险对比报告' : '慢病风险评估报告'
  const pdf = await PDFDocument.create()
  pdf.setTitle(title + '（' + member.label + '）· 模拟报告')
  const page = pdf.addPage(PageSizes.A4)
  const canvas = drawPage(title, member, assessment, created, previous)
  const jpg = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas export failed')), 'image/jpeg', .98)
  })
  const image = await pdf.embedJpg(await jpg.arrayBuffer())
  page.drawImage(image, page.getSize())

  const url = URL.createObjectURL(new Blob([await pdf.save()], { type: 'application/pdf' }))
  const link = document.createElement('a')
  link.href = url
  const dates = (previous ? stamp(previous.created) + '-' : '') + stamp(created)
  link.download = '正亦歆-' + title + '-' + member.label + '-' + dates.replace(/:/g, '') + '-演示.pdf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
// #endif

export function downloadComparison(current: Prediction, previous: Prediction) {
  return downloadReport(current.member, current.assessment, current.created, previous)
}

export async function downloadReport(member: Member, assessment: Assessment | null, created = Date.now(), previous?: Prediction) {
  // #ifdef H5
  if (generating) return
  generating = true
  uni.showLoading({ title: '生成报告中', mask: true })
  try {
    await savePdf(member, assessment, created, previous)
    uni.hideLoading()
  } catch (error) {
    uni.hideLoading()
    console.error('报告生成失败', error)
    uni.showToast({ title: '报告生成失败，请重试', icon: 'none' })
  } finally {
    generating = false
  }
  // #endif
  // #ifndef H5
  uni.showToast({ title: '请在 H5 浏览器中下载报告', icon: 'none' })
  // #endif
}
