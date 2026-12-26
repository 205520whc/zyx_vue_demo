# 家庭健康演示图标

使用内置 imagegen 工具，根据三份已确认的设计图生成透明图集，按图标分切后用于本地界面。图集中的文件均位于 `src/static/art/` 目录。

| 文件 | 用途 |
|---|---|
| `self.png`、`dad.png`、`mom.png` | 家庭成员 |
| `folder.png`、`logo.png` | 首页档案与品牌 |
| `assistant.png`、`heartbeat.png` | 小康和报告图标 |
| `watch.png`、`ring.png` | 设备管理 |

## 生成提示词

```text
Use case: logo-brand. Create one SQUARE PNG TRANSPARENT sprite atlas for this mobile health app using the reference mockups. Only reproduce the nine small isolated illustrations and nothing else. No UI, phones, text, grid lines, labels, checkerboard, panels, badges, borders, or bounding rectangles. Make a 3x3 precisely aligned evenly spaced grid, all on a transparent background. Each sprite is isolated and fully contained within the central 80% of its own equal-sized square tile, with generous transparent gutters. Every single sprite is placed exactly at its tile's center. Same warm and impeccably polished 3D soft studio light with subtle shading as the references. All objects crisp and clean, high-end consumer app. 
FIRST ROW: Three large equal circular Chinese user portrait avatar illustrations in exactly the same friendly 3D cartoon style and order as the first image. Each face on a round colored disk. LEFT Chinese son, 33, short dark hair, white crew neck and light teal shirt, pale mint disk. CENTER His Chinese father with side swept grey hair, 62, soft smile, rectangular glasses, light blue shirt, pale blue disk. RIGHT His mother with short wavy dark brown hair, 58 smiling in a coral cardigan, soft peach disk.
MIDDLE ROW, three standalone isolated objects on transparency, no disks: LEFT: reproduce the mint-green three dimensional 3/4 medical file folder from the first screenshot as closely as possible with a prominent dark green plus on the front and a white paper medical record sheet peeking out with light blue and teal lines, a small glossy red heart on a white round badge in its lower right corner, tilted slightly clockwise, soft shadows on the actual object, no background. CENTER: the charming tiny glossy white medical assistant robot from the third reference, white porcelain floating round head with a glossy deep emerald face and two glowing mint happy eyes, two green sprout leaves on the top of its head, small white body, waving hello. RIGHT: a deep mint teal gradient pair of leaves health logo like the icon to the left of the brand name in the first reference, logo symbol only.
BOTTOM ROW: LEFT: a smartwatch like the one in the rightmost screen of the 2nd reference, three quarter view with teal strap and silver rounded square body black face with three tiny pastel activity rings, no text. CENTER: a titanium silver smart ring like the rightmost screen in the second reference, three quarter angle with inner black band and two glowing green sensors. RIGHT: a small glossy 3D red heart with white heartbeat zigzag through the center like the bottom red heart in the rightmost screen of the third reference. All on transparent background with empty space around them. 
Exactly nine objects in exactly 3 evenly spaced rows of 3. Do not draw a UI or any screens.
```
