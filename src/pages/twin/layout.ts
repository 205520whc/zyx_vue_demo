import type { MemberId } from '@/stores/archive'

type Point = [number, number]
// Fractional coordinates in each 887 × 1774 portrait, in disease order:
// left of the image (lung), upper heart and lower heart.
const anchors: Record<MemberId, [Point, Point, Point]> = {
  self: [[.383, .292], [.585, .278], [.598, .321]],
  dad:  [[.383, .305], [.586, .291], [.598, .332]],
  mom:  [[.383, .293], [.586, .282], [.597, .324]],
}

const place = (x: number, y: number) => 'left:' + x + 'px;top:' + y + 'px;'
const box = (x: number, y: number, w: number, h: number) =>
  place(x, y) + 'width:' + w + 'px;height:' + h + 'px;'

function segment([x, y]: Point, [toX, toY]: Point) {
  const dx = toX - x
  const dy = toY - y
  return place(x, y) + 'width:' + (Math.hypot(dx, dy) + 1) + 'px;transform:rotate(' + Math.atan2(dy, dx) + 'rad);'
}

export function layoutFor(member: MemberId, width: number, height: number) {
  const h = Math.min(height * .928, width * 1.65)
  const w = h / 2
  const x = (width - w) / 2
  const y = (height - h) * .25
  const cardW = width * .218
  const cardH = Math.min(width * .177, h * .154)
  const inset = width * .035
  const pins = anchors[member].map(([u, v], index) => {
    const right = index !== 0
    const px = x + u * w
    const py = y + v * h
    const cardX = right ? width - inset - cardW : inset
    const cardY = y + h * [v - .045, v - .108, v + .055][index]
    const edge = right ? cardX : cardX + cardW
    const bend = edge + (right ? -1 : 1) * width * .044
    const joint = right && index === 1 ? px + width * .024 : (px + bend) / 2
    return {
      card: box(cardX, cardY - cardH / 2, cardW, cardH),
      point: place(px, py),
      lines: [
        segment([px, py], [joint, py]),
        segment([joint, py], [bend, cardY]),
        segment([bend, cardY], [edge, cardY]),
      ],
    }
  })
  return { figure: box(x, y, w, h), ground: place(width / 2, y + h * .98), pins }
}
