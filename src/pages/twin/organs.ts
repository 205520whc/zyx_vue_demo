import type { MemberId } from '@/stores/archive'
import { drawFlow } from './flow'

type Context = CanvasRenderingContext2D

// Match the trachea, lung apices and heart to each portrait. All paths below
// are independent vector layers. The underlying portrait stays perfectly still.
const chest = {
  dad:  { x: 444, y: 404, width: 1, height: 1, heartY: 0 },
  mom:  { x: 445, y: 390, width: .95, height: 1, heartY: -13 },
  self: { x: 447, y: 383, width: .965, height: 1.03, heartY: -17 },
}

function smooth(t: number) {
  return .5 - .5 * Math.cos(Math.PI * t)
}

function stroke(ctx: Context, width: number, color: string | CanvasGradient) {
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function lungs(ctx: Context, owner: MemberId, ms: number) {
  const phase = (ms % 4400) / 4400
  const air = smooth(phase < .42 ? phase / .42 : (1 - phase) / .58)
  if (air < .001) return
  const { x, y, width, height } = chest[owner]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(width, height)
  ctx.translate(-444, -404)
  ctx.globalAlpha = air

  // The upper airways stay anchored. The lower lobes widen and the base
  // descends on the inhale, then takes a little longer to rise on the exhale.
  const out = 16 * air
  const down = 14 * air
  const fill = ctx.createLinearGradient(0, 404, 0, 670)
  fill.addColorStop(0, 'rgba(165,255,255,.28)')
  fill.addColorStop(.52, 'rgba(15,218,255,.34)')
  fill.addColorStop(1, 'rgba(58,249,255,.67)')
  for (const right of [false, true]) {
    ctx.save()
    if (right) {
      ctx.translate(888, 0)
      ctx.scale(-1, 1)
    }
    ctx.beginPath()
    ctx.moveTo(423, 467)
    ctx.bezierCurveTo(417, 410, 407, 388, 365 - out * .25, 414)
    ctx.bezierCurveTo(295 - out, 463, 259 - out, 519, 283 - out, 645 + down)
    ctx.quadraticCurveTo(286 - out, 661 + down, 294 - out, 655 + down)
    ctx.bezierCurveTo(322 - out, 605 + down, 363, 612 + down, 399, 605 + down)
    ctx.bezierCurveTo(451, 595 + down, 425, 512, 423, 467)
    ctx.fillStyle = fill
    ctx.fill()
    stroke(ctx, 18, 'rgba(42,249,255,.18)')
    stroke(ctx, 9, 'rgba(79,246,255,.47)')
    stroke(ctx, 3.5, '#e6ffff')
    ctx.restore()
  }

  // A travelling highlight follows the trachea into the visible bronchi.
  const lightY = 380 + 223 * air
  const light = ctx.createLinearGradient(0, lightY - 100, 0, lightY + 65)
  light.addColorStop(0, 'rgba(116,255,255,.15)')
  light.addColorStop(.6, '#ffffff')
  light.addColorStop(1, 'rgba(94,255,255,.16)')
  ctx.beginPath()
  ctx.moveTo(444, 398)
  ctx.lineTo(444, 454)
  ctx.quadraticCurveTo(442, 467, 405, 486)
  ctx.quadraticCurveTo(390, 496, 369, 538 + down * .45)
  ctx.quadraticCurveTo(347, 556 + down, 313 - out, 560 + down)
  ctx.moveTo(396, 487)
  ctx.quadraticCurveTo(359, 475, 326 - out * .5, 495)
  ctx.moveTo(446, 458)
  ctx.quadraticCurveTo(476, 486, 493, 486)
  ctx.moveTo(538, 480)
  ctx.quadraticCurveTo(570, 489, 585 + out, 536 + down)
  stroke(ctx, 10, 'rgba(117,253,255,.25)')
  stroke(ctx, 5, light)

  // Keep the lung behind the heart even between beats, when the original
  // heart artwork shows through the transparent canvas.
  const mask = ctx.createRadialGradient(512, 546, 63, 512, 546, 97)
  mask.addColorStop(0, '#000000')
  mask.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.globalAlpha = 1
  ctx.fillStyle = mask
  ctx.fillRect(415, 449, 194, 194)
  ctx.restore()
}

function heart(ctx: Context, owner: MemberId, ms: number) {
  // A quick contraction and shorter rebound followed by a resting interval.
  const t = (ms % 960) / 960
  const beat = t < .15 ? smooth(t / .15)
    : t < .32 ? 1 - smooth((t - .15) / .17)
    : t < .43 ? .46 * smooth((t - .32) / .11)
    : t < .68 ? .46 * (1 - smooth((t - .43) / .25)) : 0
  if (beat < .001) return
  ctx.save()
  ctx.translate(0, chest[owner].heartY)
  const halo = ctx.createRadialGradient(512, 555, 34, 512, 555, 111)
  halo.addColorStop(0, 'rgba(255,93,85,.25)')
  halo.addColorStop(.52, 'rgba(255,53,68,.49)')
  halo.addColorStop(1, 'rgba(255,52,57,0)')
  ctx.globalAlpha = beat
  ctx.fillStyle = halo
  ctx.fillRect(401, 444, 222, 222)

  // The base stays attached to the vessels while the tip moves farther and
  // slightly outward. A curved highlight and branching vessels follow it.
  const dx = 10 * beat
  const dy = 13 * beat
  const muscle = ctx.createRadialGradient(487 - dx, 529, 3, 511, 563, 75 + dy)
  muscle.addColorStop(0, 'rgba(255,187,139,.54)')
  muscle.addColorStop(.32, 'rgba(255,92,65,.37)')
  muscle.addColorStop(.67, 'rgba(216,11,12,.55)')
  muscle.addColorStop(.9, 'rgba(255,95,85,.91)')
  muscle.addColorStop(1, '#ffc1a2')
  ctx.beginPath()
  ctx.moveTo(491, 519)
  ctx.bezierCurveTo(509, 507, 523, 508, 534, 527)
  ctx.bezierCurveTo(569 + dx, 532, 579 + dx, 613 + dy, 546 + dx, 619 + dy)
  ctx.bezierCurveTo(526, 628 + dy, 459 - dx, 599 + dy, 459 - dx, 574)
  ctx.bezierCurveTo(433 - dx, 558, 449 - dx, 491, 491, 519)
  ctx.fillStyle = muscle
  ctx.fill()
  stroke(ctx, 10, 'rgba(255,143,103,.42)')
  stroke(ctx, 3, '#fff0d8')
  ctx.beginPath()
  ctx.moveTo(493, 518)
  ctx.bezierCurveTo(483, 543, 456 - dx, 552, 460 - dx, 575)
  ctx.moveTo(529, 528)
  ctx.bezierCurveTo(516, 558, 550 + dx, 579, 538 + dx, 608 + dy)
  ctx.moveTo(528, 549)
  ctx.quadraticCurveTo(538 + dx, 549, 554 + dx, 573)
  ctx.moveTo(534 + dx * .5, 578)
  ctx.quadraticCurveTo(526, 590, 510, 598 + dy)
  ctx.moveTo(484 - dx, 536)
  ctx.quadraticCurveTo(472 - dx, 552, 477 - dx, 569)
  ctx.moveTo(531, 561)
  ctx.quadraticCurveTo(521, 575, 505, 578 + dy)
  stroke(ctx, 2.1, 'rgba(255,227,202,.89)')
  ctx.restore()
}

export function createRenderer(ctx: Context, owner: MemberId) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  return (ms: number) => {
    lungs(ctx, owner, ms)
    heart(ctx, owner, ms)
    drawFlow(ctx, owner, ms)
  }
}
