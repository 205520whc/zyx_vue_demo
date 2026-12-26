# 最新风险评估与预测报告

采用内置 imagegen 工具生成，两张 UI 稿均显示爸爸的示例数据。页面为产品设计预览，未改动程序。

- [首页与病种解读](zyx-latest-risk-home-v1.png) 展示首页重点风险与相较上次的变化。点病种查看当次解读和过去三次的预测概率，可从面板进入完整报告或继续问小亦 AI。
- [历史报告与完整报告](zyx-latest-risk-reports-v1.png) 展示“历史报告”和“完整报告”两条路径。前者直达该成员健康档案的 AI 预测报告列表，后者直达最新评估结果。
- 从报告进入[两次对比](zyx-prediction-history-v1.png)和[数字孪生时间轴](zyx-prediction-timeline-v1.png)时沿用当前家庭成员和评估日期。

## 示例数据

| 日期 | 慢阻肺 | 冠心病 | 心衰 |
| --- | --- | --- | --- |
| 2026.12.20 | 6% | 4% | 2% |
| 2026.09.15 | 8% | 5% | 2% |
| 2026.06.10 | 12% | 5% | 3% |

首页展示 3 项。完整报告中的 2 型糖尿病、慢性肾病和脑卒中及相关数值为展示更多病种时的排版示例，未确认模型支持范围或优先级算法。变化量以百分点表示。

## 首页与病种解读提示词

参考[当前首页](../preview.png)、[报告历史和对比设计稿](zyx-prediction-history-v1.png)、现有爸爸的风险报告实测截图。

```text
Use case: ui-mockup. Make one premium Chinese family healthcare app design review image with TWO equally wide, completely visible mobile app screens side by side, both 390×844 aspect ratio. Overall composite is near square, a little taller than wide, approximately 1200 x 1310 or larger. Screens extend all the way to all four edges with just a hairline pale gray vertical divider between them. Flat front-on Figma export, pixel-perfect screen captures. No phone hardware, outer frame, status bars, slide title, external margins, cursor, external callouts, connecting arrows or explanatory notes. Show the entire two pages including bottoms. Maintain the distinctive visual language of the supplied actual app screenshots. Smooth luminous very pale mint background, jade green #009780, near-black text, secondary dark slate, bright white surfaces with generous 16px rounded corners and very subtle diffuse shadows. Crisp modern Chinese PingFang SC font with readable medium weights and refined hierarchy for a consumer mobile app. Sections breathe, align every baseline and every column carefully. Reproduce all visible UI text precisely in simplified Chinese; avoid adding any unlisted text. All percentages are fictitious design sample data. No unsolicited diagnosis, advice or medical claims.

These two screens are consecutive states of the same app. Reference 1 is the current homepage to be edited. Reference 2 is a style and data reference for the history, colours and robot only, do NOT draw that page. Reference 3 shows the existing lung icon and AI assistant, visual assets only.

LEFT SCREEN — the updated home page. Reproduce the home page from reference 1 extremely faithfully. Keep the twin-green-leaf brand mark, exact brand words "正亦歆 · 慢病预测" with "时刻守护您的健康" underneath, notification bell and small red dot, and the same three small circular avatar portraits with "本人"   "爸爸"   "妈妈". Father with glasses selected with the outlined pill exactly as reference. Then the elegant jade-to-mint hero banner "爸爸的健康档案" with "62岁 · 3份体检报告", white button "管理健康档案  ›" and beautiful 3D green healthcare folder, paperwork and red heart on the right. Slightly reduce height of banner if necessary.

The most important change is the large central white assessment card, REPLACING the previous card. Top row with bold left title "最新风险评估" and ONE teal text link "历史报告  ›" on the right. Small grey line underneath "2026.12.20 · 未来 3 年发病概率 · 示例". Three separate, visually balanced columns with thin pale vertical dividers. Each has one LARGE bold percentage, then disease name with tiny subtle right chevron (indicates tappable), then the change since the previous report in a small, tight light-green rounded badge or grey badge. Keep the 3 items aligned, don't wrap text.
Column 1: orange "6%" above "慢阻肺 ›" above mint-green small label "↓ 2 个百分点".
Column 2: jade "4%" above "冠心病 ›" above mint-green small label "↓ 1 个百分点".
Column 3: blue "2%" above "心衰 ›" above light gray label "持平".
Underneath, place ONE row with two buttons, a shorter outline jade button "完整报告" on the left and a wider solid teal filled button "开始新的 AI 预测" on the right. No extra charts, history entries or interpretation here.
Keep the original separate white "今日健康数据" card with "详情 ›" and THREE columns showing purple "昨晚睡眠" and "7时16分" with purple mini bars and "智能戒指", blue "血氧" and "98%" with blue sparkline and "手表 · 09:32", red "心率" and "72 次/分" with red sparkline and "手表 · 09:38". Preserve original white bottom tab bar: "首页" with selected jade house, "数字孪生" with GRAYSCALE overlapping twin profiles icon, "小亦 AI" with GRAYSCALE sprouting robot head, "我的" with grey outline person.

RIGHT SCREEN — the result of tapping "慢阻肺" on the LEFT. The same homepage can be seen behind a uniform semi-transparent dim charcoal scrim at the top. Fully opaque white bottom sheet sits flush with the BOTTOM edge, spans the entire screen width, covers about 72% of screen height, large rounded upper corners and one small pale gray grabber. No tab bar visible below sheet. Clear, simple, with deliberate whitespace.
Top of sheet: tasteful small coral lung icon before bold "慢阻肺风险解读" at left and a thin close X at far right. Secondary line "爸爸 · 2026.12.20 · 示例数据".
Summary line: strong large orange "6%" with caption "未来 3 年发病概率". Next to it a mint green badge "较上次下降 2 个百分点".
Small heading "历次评估" and one beautiful clean descending orange line chart with soft apricot area fade and exactly THREE circular markers; no axes or ticks except for specified dates. Place a dark value just above each dot and date below. First at left is highest, labeled "12%" with date "06.10"; second in middle lower, "8%" with "09.15"; third right endpoint lowest "6%" with "12.20". Do NOT add dots, titles, lines, extra words, or other dates.
Below chart, pale mint callout with original little sprout robot from reference, bold "小亦 AI 解读" and the Chinese sentence "每 100 位情况相似的人中，预计约 6 位会在未来 3 年内患慢阻肺。" Use dark text, emphasize the "6 位" in jade. Muted note "示例数据仅供参考，不能用于诊断。"
At bottom a single row of TWO aligned buttons: outlined "查看完整报告" and solid jade "继续问小亦 AI". Do not duplicate these actions. Preserve accurate Chinese and numbers above all.
```

## 历史报告与完整报告提示词

参考[报告历史和对比设计稿](zyx-prediction-history-v1.png)、现有爸爸的风险报告实测截图、[当前首页](../preview.png)。

```text
Use case: ui-mockup. Make one premium Chinese family healthcare app design review image with TWO equally wide, completely visible mobile app screens side by side, both 390×844 aspect ratio. Overall composite is near square, a little taller than wide, approximately 1200 x 1310 or larger. Screens extend all the way to all four edges with just a hairline pale gray vertical divider between them. Flat front-on Figma export, pixel-perfect screen captures. No phone hardware, outer frame, status bars, slide title, external margins, cursor, external callouts, connecting arrows or explanatory notes. Show the entire two pages including bottoms. Maintain the distinctive visual language of the supplied actual app screenshots. Smooth luminous very pale mint background, jade green #009780, near-black text, secondary dark slate, bright white surfaces with generous 16px rounded corners and very subtle diffuse shadows. Crisp modern Chinese PingFang SC font with readable medium weights and refined hierarchy for a consumer mobile app. Sections breathe, align every baseline and every column carefully. Reproduce all visible UI text precisely in simplified Chinese; avoid adding any unlisted text. All percentages are fictitious design sample data. No unsolicited diagnosis, advice or medical claims.

This image demonstrates two different destination pages reached from separate homepage links, one is the HISTORICAL ARCHIVE and the other is the FULL SINGLE REPORT. Reference 1 LEFT half is exactly the correct approved design for the left page, reproduce it faithfully. Replace reference 1 RIGHT page with the NEW full individual report detailed below. Reference 2 is the app's existing detailed report style and icon vocabulary. Reference 3 is only for consistent illustration and typography. Do NOT show a home page here. These are secondary screens with top back chevrons and bottom action bars, no tab bars.

LEFT SCREEN — preserve the left screen of reference 1. Top title "管理健康档案", family avatar row "本人"  "爸爸"  "妈妈", father selected. Three tab labels "个人信息"   "历年体检报告"   "AI 预测报告" with third selected and underlined in teal. Section header "爸爸的预测报告" and small "共 3 份" at right. Subtext "未来 3 年发病概率 · 示例数据". Match its same three dated report cards, latest highlighted with thin teal border. Every card has "查看报告 ›" at top right and three matching columns with values above the matching labels. First card "2026.12.20" with badge "最新", orange "6%" over "慢阻肺", teal "4%" over "冠心病", blue "2%" over "心衰". Two actions under the latest card "与上次对比" and "查看数字孪生". Second card "2026.09.15" and "8%" "5%" "2%" over the same respective three diseases. Third card "2026.06.10" and "12%" "5%" "3%" over the same respective three diseases. Bottom pinned button "开始新的 AI 预测".

RIGHT SCREEN — NEW full report for December 20 with all 6 risks visible. Back chevron at upper left and centered bold "爸爸的风险报告". Top summary shows a small round thumbnail of the same father adjacent to bold date "2026.12.20", small mint badge "最新" and a secondary line "自研模型预测 · 示例数据". A single generous white card headed "未来 3 年发病概率" with quiet small "共 6 项" aligned right. Below show exactly SIX ordered rows. Six distinct illustrated anatomical icons or health symbols, small in the same softly dimensional colorful style as reference 2. Each row has an icon aligned at left, bold disease name to the right of icon, probability visually prominent and right aligned in a single column near right edge, then subtle gray right chevron indicating tappable. Very clean fine horizontal dividers between rows. No horizontal bars and no graphs. Keep numbers clear, no duplicate rows.
First row: pink lungs, "慢阻肺", orange "6%".
Second: red anatomical heart, "冠心病", teal "4%".
Third: blue heart with heartbeat line, "心衰", blue "2%".
Fourth: amber pancreas icon, "2 型糖尿病", dark slate "1.8%".
Fifth: paired purple kidneys, "慢性肾病", dark slate "1.5%".
Sixth: small pink brain, "脑卒中", dark slate "1%".
Subtle helper line below list "点击病种查看小亦 AI 解读".
Under that card: a small white disclosure row "本次评估资料" with small document icon, "已核对" and down chevron on right. Another matching two-column row with mint tinted shortcuts "与上次对比" and "查看数字孪生". Gray microcopy "示例数据仅供参考，不能用于诊断。" Pinned white action area at bottom with bordered jade "下载 PDF 报告" button and solid jade "继续问小亦 AI" button. Clean white breathing room around the actions. All six rows fully visible. Do not copy the comparison page.
Make it an appealing, calm experience with perfectly legible Chinese typography. The numbers on both sides must correspond exactly.
```
