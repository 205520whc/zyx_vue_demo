import type { MemberId } from '@/stores/archive'

type Point = [x: number, y: number]

// Follow the inner folds, then the outer colon, ending above the bladder.
// These landmarks are in the father's portrait, with a fit for each abdomen.
const bends: Point[] = [
  [393,827], [411,833], [428,847], [458,845], [484,858], [497,873],
  [490,889], [470,891], [468,875], [450,869], [421,870], [399,862],
  [381,865], [384,876], [404,886], [400,901], [375,901], [353,894],
  [342,868], [344,826], [353,797], [368,787], [405,801], [448,810],
  [488,805], [527,787], [543,795], [551,833], [553,870], [542,899],
  [514,916], [480,917], [460,916], [451,922],
]
const fit = {
  dad:  { x: 448, y: 787, sx: 1, sy: 1 },
  mom:  { x: 445, y: 756, sx: .885, sy: .93 },
  self: { x: 448, y: 762, sx: .895, sy: .96 },
}

// Round each bend with a quadratic arc. Sample by distance once so the water
// moves at the same speed through tight turns and longer straight sections.
function makeStream() {
  const path: Point[] = [bends[0]]
  for (let i = 1; i < bends.length - 1; i++) {
    const [ax, ay] = bends[i - 1]
    const [bx, by] = bends[i]
    const [cx, cy] = bends[i + 1]
    for (let step = 0; step <= 10; step++) {
      const t = step / 10
      const u = (1 - t) ** 2 / 2
      const v = t ** 2 / 2
      const x = bx + u * (ax - bx) + v * (cx - bx)
      const y = by + u * (ay - by) + v * (cy - by)
      const [px, py] = path[path.length - 1]
      const distance = Math.hypot(x - px, y - py)
      for (let d = 2; d <= distance; d += 2) {
        path.push([px + (x - px) * d / distance, py + (y - py) * d / distance])
      }
    }
  }
  return path
}

const stream = makeStream()
const tail = 68

export function drawFlow(ctx: CanvasRenderingContext2D, owner: MemberId, ms: number) {
  const head = Math.floor((ms % 4900) / 4600 * (stream.length + tail))
  if (head >= stream.length + tail) return
  const { x, y, sx, sy } = fit[owner]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sx, sy)
  ctx.translate(-448, -787)
  ctx.globalAlpha = Math.min(1, head / 18, (stream.length + tail - head) / tail)

  // A translucent body, a narrower bright core and a short glint at the front.
  function ribbon(length: number, width: number, color: string, offsetY = 0) {
    const start = Math.max(0, head - length)
    const end = Math.min(head, stream.length - 1)
    if (start >= end) return
    ctx.beginPath()
    ctx.moveTo(stream[start][0], stream[start][1] + offsetY)
    for (let i = start + 1; i <= end; i++) {
      ctx.lineTo(stream[i][0], stream[i][1] + offsetY)
    }
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  ribbon(tail, 22, 'rgba(149,255,255,.25)')
  ribbon(59, 17, 'rgba(0,153,206,.4)')
  ribbon(53, 13, 'rgba(0,186,222,.6)')
  ribbon(42, 16, 'rgba(43,235,249,.7)')
  ribbon(34, 10, 'rgba(101,255,255,.76)')
  ribbon(21, 4, 'rgba(255,255,255,.88)', -3)
  for (const delay of [0, 17, 34, 57, 68]) {
    const point = stream[head - delay]
    if (!point) continue
    const [px, py] = point
    const radius = delay === 0 ? 8 : delay === 57 ? 4 : 2.5
    ctx.beginPath()
    ctx.arc(px, py, radius, 0, Math.PI * 2)
    ctx.fillStyle = '#ecffff'
    ctx.fill()
    ctx.lineWidth = 2
    ctx.strokeStyle = '#35ebf1'
    ctx.stroke()
  }
  ctx.restore()
}
