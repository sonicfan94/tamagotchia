import { CanvasTexture, NearestFilter, RepeatWrapping, SRGBColorSpace } from 'three'

export function createBezelStarTexture(): CanvasTexture {
  const w = 256
  const h = 64
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('2d context unavailable')

  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, '#f9a8d4')
  grad.addColorStop(0.5, '#ddd6fe')
  grad.addColorStop(1, '#bae6fd')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < 28; i++) {
    const x = (i * 37 + 11) % (w - 8)
    const y = (i * 19 + 7) % (h - 8)
    if (i % 5 === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
      drawStar(ctx, x, y, 3, 4)
    } else if (i % 5 === 1) {
      drawHeart(ctx, x + 2, y + 2)
    } else if (i % 5 === 2) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
      drawDiamond(ctx, x, y, 3)
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.beginPath()
      ctx.arc(x, y, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new CanvasTexture(c)
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.repeat.set(2, 0.5)
  tex.magFilter = NearestFilter
  tex.minFilter = NearestFilter
  tex.colorSpace = SRGBColorSpace
  return tex
}

function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outer: number) {
  const inner = outer * 0.45
  ctx.beginPath()
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = (Math.PI * i) / spikes - Math.PI / 2
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
  ctx.fill()
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.fillStyle = 'rgba(255, 200, 220, 0.55)'
  ctx.beginPath()
  ctx.moveTo(x, y + 1.5)
  ctx.bezierCurveTo(x, y, x - 3, y, x - 3, y + 1.5)
  ctx.bezierCurveTo(x - 3, y + 3.5, x, y + 4.5, x, y + 5)
  ctx.bezierCurveTo(x, y + 4.5, x + 3, y + 3.5, x + 3, y + 1.5)
  ctx.bezierCurveTo(x + 3, y, x, y, x, y + 1.5)
  ctx.fill()
  ctx.restore()
}

function drawDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath()
  ctx.moveTo(cx, cy - size)
  ctx.lineTo(cx + size * 0.6, cy)
  ctx.lineTo(cx, cy + size)
  ctx.lineTo(cx - size * 0.6, cy)
  ctx.closePath()
  ctx.fill()
}
