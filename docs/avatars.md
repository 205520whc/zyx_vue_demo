# 头像素材

四个头像由内置 imagegen 工具生成，按原始四宫格切分并缩小到 192 × 192，在页面上通过圆形遮罩显示。项目内路径如下。

- `src/static/avatars/mom.png`
- `src/static/avatars/assistant.png`
- `src/static/avatars/self.png`
- `src/static/avatars/dad.png`

## 生成提示词

```text
Use case: illustration-story
Asset type: a single SQUARE 2x2 portrait avatar sprite sheet for a family health mobile UI.
Create one square image divided precisely into FOUR equally sized SQUARE avatar tiles. Each tile fills its whole quadrant with a plain pastel background right to all edges. Tiles touch exactly at halfway on X and Y. No frame, no separators, no circles, no margins, NO letters or symbols or text. All four portraits face forward, centered, shown head and tops of shoulders in each tile with hair starting about 10% from top, chic, friendly, approachable, warm smiles. Leave enough headroom to fit circular crops. Strikingly simple and clear at 40px. East Asian Chinese portrait characters.
TOP LEFT: 58-year-old friendly mother, light smile, short voluminous wavy dark brown bob with a couple gray streaks, coral red cardigan and cream top, pale warm ivory peach background.
TOP RIGHT: friendly female healthcare assistant in her 30s with short dark teal-black side-parted hair tucked behind ears, white coat and teal scrub top, stethoscope, gentle pale mint turquoise background.
BOTTOM LEFT: her male patient, a Chinese 33-year-old son in a sea-blue crewneck tee, short black hair, soft blue background.
BOTTOM RIGHT: his elderly 62-year-old father with short grey hair and glasses wearing a warm khaki collared shirt, butter yellow background.
Style: polished simple flat editorial vector portraits with soft subtle shading, expressive simple dark eyes, round warm friendly faces, restrained natural proportions, soft warm skin colors, minimal clean shapes, unified style and scale across tiles. No extra props, no logos, no 3D.
```
