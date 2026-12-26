# AI 预测报告历史与数字孪生时间轴

使用内置 imagegen 工具生成的两张 UI 设计稿，均以爸爸的模拟数据为例。未更改应用功能。

- [历史报告与两次对比](zyx-prediction-history-v1.png)展示健康档案中的“AI 预测报告”页签，以及从最新报告进入“与上次对比”的效果。
- [数字孪生时间轴](zyx-prediction-timeline-v1.png)展示同一页面选中不同评估日期时的两种状态。点击“查看报告”可进入对应日期的报告。

| 评估日期 | 慢阻肺 | 冠心病 | 心衰 |
| --- | --- | --- | --- |
| 2026.12.20 | 6% | 4% | 2% |
| 2026.09.15 | 8% | 5% | 2% |
| 2026.06.10 | 12% | 5% | 3% |

百分比为各次评估时预测的未来 3 年发病概率，变化量按百分点表示。数据仅用于展示界面。

## 历史报告与对比页提示词

参考应用的[健康档案](../archive.png)和[首页](../preview.png)截图。

```text
Use case: ui-mockup. Create a high-fidelity MOBILE UI DESIGN REVIEW image for the same Chinese family health app 正亦歆. ONE paired mockup, TWO complete tall mobile screens side by side, both of equal width, perfectly aligned top and bottom. Total canvas nearly square, slightly taller than wide. Each screen individually a 390×844 portrait mobile viewport. Front-on, flat Apple-quality Figma export. Very narrow neutral pale blue-grey gutter between screens. Screen content fills the canvas edge to edge. No hardware, no curved hardware frame, no phone mockup, no top status bar, no explanation, no caption outside UI, no watermark, no large blank space, nothing cropped. Exact simplified Chinese text in crisply rendered PingFang SC font, generous legible sizes for adults managing their parents' health. Strict baseline alignment. Use the beautiful original jade-teal #009780, pale mint wash, near-white background, near-black ink #102323, slate secondary type, soft white cards with 16px corners and feathered shadows. Plenty of breathing room, tasteful professional health software, polished as a real consumer app. Numbers must be precise. Do not add any unrequested text.
Reference 1 shows our existing "管理健康档案" app style and the silver-haired dad with glasses avatar. Reference 2 gives the exact visual system, same avatars and three color-coded percentages to reuse. Design two NEW pages of this app about saved model predictions. Do NOT copy the old vitals table or the home screen. Neither screen has bottom tabs; these are secondary pages with fixed action bars.

LEFT SCREEN – archived AI reports. Top app bar back chevron left, centered "管理健康档案". Underneath a slim row with the three familiar small circular family avatars and labels "本人"  "爸爸"  "妈妈". Center father selected with teal outline pill. Below a single horizontal tab strip "个人信息"   "历年体检报告"   "AI 预测报告" with the THIRD tab teal, bold and underlined. Next line heading "爸爸的预测报告" and small text at right "共 3 份". Subtext "未来 3 年发病概率 · 示例数据".
Three dated report cards stacked with even gaps, generous spacing. Each has a small teal document icon, bold date at upper left and "查看报告  ›" at upper right. Each card has one aligned horizontal row of three LARGE bold percentages, orange on the left, teal in the middle, blue on the right. Each number gets one small black disease name directly BELOW: "慢阻肺"   "冠心病"   "心衰". Use the same order on ALL THREE cards. No charts on this screen.
Top highlighted card: very slight mint tint and thin jade keyline, date "2026.12.20" + small mint badge "最新". Its numbers are exactly "6%"   "4%"   "2%". At the bottom of this first card, two evenly sized action buttons "与上次对比" in pale teal and "查看数字孪生" in solid jade.
Second card: date "2026.09.15", numbers "8%"   "5%"   "2%".
Third card: date "2026.06.10", numbers "12%"   "5%"   "3%".
Fixed white bottom area has a single wide filled teal "开始新的 AI 预测" button. Keep all three cards completely visible.

RIGHT SCREEN – the comparison after tapping 与上次对比. Back chevron and centered navbar title "报告对比". Under header use the same avatar of dad beside "爸爸" and a small quiet "示例数据" label on right. A white date selector panel containing two columns. Left "上次" with "2026.09.15" and small down chevron; right "本次" with "2026.12.20" and small down chevron. A small right-pointing arrow between the dates.
One large beautiful white card titled "未来 3 年发病概率". Show three generously separated rows with ample whitespace, each a precise clear before and after comparison. In each row the disease name in bold is on the left, a softly tinted change badge on the right, and below that are large numbers in a horizontal before → after layout. Put a soft grey divider between rows. Distinguish rows with a small colorful medical icon at left of the disease name. NO bars, graphs or duplicated metrics.
Row 1 "慢阻肺" with small lungs icon, green badge "下降 2 个百分点", muted dark grey "8%" → large orange "6%".
Row 2 "冠心病" with small heart icon, green badge "下降 1 个百分点", muted dark grey "5%" → large jade "4%".
Row 3 "心衰" with small blue heart-pulse icon, grey badge "持平", muted dark grey "2%" → large blue "2%".
Below this card a slim mint callout with the cute tiny leaf-sprout robot avatar and "小亦 AI 解读" in bold, then this exact Chinese sentence "与上次相比，慢阻肺和冠心病的预测风险下降，心衰风险持平。". A small quiet line of text "预测结果仅供参考，不能用于诊断。" Sticky bottom white action bar has outlined "下载 PDF" button on left, solid teal "继续问小亦 AI" button on right. Keep all Chinese legible and every percentage accurate.
```

## 数字孪生时间轴提示词

参考爸爸的数字孪生页面实测截图，采用第二项为数字孪生的[现有底栏](zyx-tab-twin-v1.png)。

```text
Use case: ui-mockup. Create a high-fidelity MOBILE UI DESIGN REVIEW image for the same Chinese family health app 正亦歆. ONE paired mockup, TWO complete tall mobile screens side by side, both of equal width, perfectly aligned top and bottom. Total canvas nearly square, slightly taller than wide. Each screen individually a 390×844 portrait mobile viewport. Front-on, flat Apple-quality Figma export. Very narrow neutral pale blue-grey gutter between screens. Screen content fills the canvas edge to edge. No hardware, no curved hardware frame, no phone mockup, no top status bar, no explanation, no caption outside UI, no watermark, no large blank space, nothing cropped. Exact simplified Chinese text in crisply rendered PingFang SC font, generous legible sizes for adults managing their parents' health. Strict baseline alignment. Use the beautiful original jade-teal #009780, pale mint wash, near-white background, near-black ink #102323, slate secondary type, soft white cards with 16px corners and feathered shadows. Plenty of breathing room, tasteful professional health software, polished as a real consumer app. Numbers must be precise. Do not add any unrequested text.
Reference 1 is the exact approved in-app digital twin of dad. Preserve its layout, typography, identity and high-quality original illustration closely. Render TWO versions of this SAME app screen side by side to demonstrate how selecting a past report date updates the digital twin. Everything is identical in both screens EXCEPT for the three percentages, selected date and date subtitle. No annotations between screens. On BOTH, preserve the top bar with back chevron on left, centered heading "数字孪生", right "重新扫描". Beneath is the same family selector "本人"  "爸爸"  "妈妈", same three small circular portrait avatars, only "爸爸" is highlighted with a thin rounded green outline. Main centered title "未来 3 年发病概率".
On BOTH screens keep the father from the reference down to his white sneakers fully visible, same silver hair, black rim glasses, warm smile, the same fully opaque jade tracksuit with integrated beautiful translucent illuminated anatomical overlays on fabric. Keep the same friendly polished 3D style, no exposed flesh, no gore. Scale the full figure and glowing halo at his feet down just enough to fit the new timeline panel below his feet. His feet must be visible ABOVE the panel. Clean pale mint background and crisp vibrant organs. Exactly three white percentage labels around the figure with thin colored leader lines terminating at distinct dots. Left orange points to the lung. Top right teal and lower right blue both point to the HEART, just as in reference. Do not point to the stomach or abdomen. Use only these three labels.
LEFT SCREEN — older report. Subtitle under main heading "2026.09.15 · 历史报告 · 示例数据". Orange left badge is "慢阻肺" and "8%" underneath. Jade upper right badge "冠心病" and "5%" underneath. Blue lower right badge "心衰" and "2%" underneath.
RIGHT SCREEN — latest report. Subtitle "2026.12.20 · 最新报告 · 示例数据". Orange left "慢阻肺" and "6%" underneath. Jade upper right "冠心病" and "4%" underneath. Blue lower right "心衰" and "2%" underneath.

The key NEW feature in both screens is a compact elegant white rounded rectangular panel BETWEEN the sneakers and the bottom navigation. It is roughly 13% of each screen height, feathered shadow. Panel heading "评估时间轴" with a small calendar icon next to it, right aligned teal text link "查看报告  ›". Inside this panel a horizontal thin pale-teal line with three discrete round timeline nodes, equally spaced with ONE date label directly under each. The exact three dates in chronological order on BOTH screens: "06.10" at left, "09.15" center, "12.20" right. Use a solid teal selected dot with a mint ring and a bold white date inside a small jade pill underneath. Both other dots are hollow with plain grey dates. In LEFT screen select ONLY the middle node "09.15". In RIGHT screen select ONLY the rightmost node "12.20".
At very bottom, keep existing white four-tab bottom navigation from reference. "首页" under grey outlined house, "数字孪生" under the selected jade green double profile silhouettes, "小亦 AI" under a GRAYSCALE sprout robot, "我的" under grey single profile. NO other buttons or tabs. Both frames entirely visible from title to bottom nav. No extra tiny text, no footnotes, no extra people, no large phone status bars or cutout.
```
