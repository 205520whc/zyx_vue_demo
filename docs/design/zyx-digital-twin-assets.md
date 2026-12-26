# 数字孪生形象素材

用内置 imagegen 工具生成透明背景的全身形象。第一张参考图为[数字孪生确认稿](zyx-digital-twin-v2.png)，第二张参考图为对应家庭成员的示例头像。页面使用 WebP 资源，前端独立绘制扫描光带、标记、引线和概率。器官图仅作示意。

| 成员 | 第二张参考图 | 页面素材 | 提示词变量 |
| --- | --- | --- | --- |
| 爸爸 | [头像](../../src/static/avatars/dad.png) | [全身形象](../../src/static/twins/dad.webp) | Change the face to match the silver-haired 62 year old Chinese father in reference 2. Clearly middle aged to elderly, neat short silver hair swept to one side, subtly defined smile lines and friendly dark rectangular glasses. Mature man's ordinary, healthy slightly stockier adult frame and natural proportions. Retain the friendly smile. |
| 本人 | [头像](../../src/static/avatars/self.png) | [全身形象](../../src/static/twins/self.webp) | Keep his face from reference 1 intact, matching reference 2. He is a 33 year old East Asian adult son with side-parted short black hair, ABSOLUTELY NO glasses, normal healthy adult build and natural adult proportions. Keep the smile. |
| 妈妈 | [头像](../../src/static/avatars/mom.png) | [全身形象](../../src/static/twins/mom.webp) | Change the face to match the 58 year old Chinese mother in reference 2, warmly smiling, mature middle-aged adult woman with gentle smile lines, short ear length wavy dark chestnut bob in the exact reference style. No glasses. Healthy ordinary adult woman's natural proportions. Modest fully opaque teal tracksuit with matching sneakers. |

## 生成提示词

每次生成一个成员，将下文的 `{description}` 替换为表中该成员的提示词变量，启用透明背景。

```text
Use case: identity-preserve / visual asset extraction. Edit the first reference into an isolated transparent full-body character sprite for the same health app, using the second reference solely for the face and identity. SINGLE PERSON HEAD TO TOE, VERY TALL PORTRAIT canvas of 1:2 proportions. Fill about 95 percent of the height with the figure. Tiny clear margin at head and under shoe soles. Whole head, hands, arms, sneakers and feet fully in frame. Perfectly centered, straight front view, standing upright facing camera, arms slightly away from body in a relaxed A pose, legs slightly apart. Stay very close to the style, quality, pose and scale of the first reference, premium beautiful semi-realistic 3D character rendering with soft studio lighting.
{description}
Keep the FULL LENGTH OPAQUE teal high collar long sleeve tracksuit, teal full length athletic pants, white and mint sneakers and watch of reference 1. Maintain the same exact glossy luminous anatomical diagram on the surface of the clothes, as a colorful 3D augmented reality overlay. Reproduce its exquisite polished transparent glass materials, fine bright white edge and clear colors against jewel teal. Show a faint holographic cyan brain outline over the hair, butterfly thyroid at neck, light blue trachea that branches into two gorgeous translucent aqua lungs, prominent coral RED luminous heart overlay positioned between the lungs slightly toward viewer's right. Amber liver with small green gallbladder on viewer's left, curved pale pink stomach on viewer's right, small spleen beside it, gold pancreas, pair of pale violet kidneys, coral pink large intestine encircling peachy small intestine and small cyan bladder. Very clear organ shapes and correct placement matching reference 1. The organs are medical illustrations projected on fabric, non-gory. No nudity. Face and hands retain natural skin color. Body and clothes must remain clearly visible and opaque.
IMPORTANT: Fully erase every single text label, colored connector line and dot, header, data card, all graphics around the person, all original background, floor, glowing foot circles, all shadows under the shoes. No new icons or marks around person. The output must only be a pristine detailed fully clothed adult figure with projected organs, shown completely including shoes. Real transparent alpha everywhere else, no ground or base, no text, no watermark, no diagram arrows and no framing.
```
