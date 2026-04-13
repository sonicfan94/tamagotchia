import type { PetDrawState, PetMood } from './types'
import { LCD_HEIGHT, LCD_HUD_RESERVED, LCD_WIDTH } from './lcdConstants'

const BODY_COLOR = '#3a3a50'
const EYE_WHITE = '#ffffff'
const EYE_PUPIL = '#1a1a2e'
const EYE_SHINE = '#ffffff'
const CHEEK_COLOR = '#f2a0b0'
const MOUTH_COLOR = '#3a3a50'
const BLUSH_SICK = '#b8d8b0'
const SWEAT_COLOR = '#88bbdd'
const HEART_COLOR = '#f28ca0'
const ZZZ_COLOR = '#9090b8'
const SPARKLE_COLOR = '#ffe070'
const CRUMB_COLOR = '#c8a868'

export function drawPet(ctx: CanvasRenderingContext2D, state: PetDrawState): void {
  const cx = Math.floor(LCD_WIDTH / 2)
  const playH = LCD_HEIGHT - LCD_HUD_RESERVED
  const idealCy = Math.floor(playH / 2) - 2
  const minCy = 16
  const maxCy = LCD_HEIGHT - LCD_HUD_RESERVED - 16
  const cy = Math.max(minCy, Math.min(maxCy, idealCy))

  const frame = Math.floor(state.animT * 2.5) % 2
  const bobY = state.mood === 'sick' ? 0 : (frame === 0 ? 0 : -1)

  const breathe = Math.sin(state.animT * 2.8) * 0.5

  drawBody(ctx, cx, cy + bobY, breathe)
  drawFace(ctx, cx, cy + bobY, state.mood, state.animT)
  drawLimbs(ctx, cx, cy + bobY, state.mood, state.animT, frame)
  drawMoodEffects(ctx, cx, cy + bobY, state.mood, state.animT)
}

function drawBody(ctx: CanvasRenderingContext2D, cx: number, cy: number, breathe: number) {
  const bodyW = 22 + breathe
  const bodyH = 18 + breathe * 0.5
  const bodyY = cy + 2

  ctx.fillStyle = BODY_COLOR
  fillRoundedEllipse(ctx, cx, bodyY, bodyW, bodyH, 0.85)

  ctx.fillStyle = '#52526a'
  fillRoundedEllipse(ctx, cx, bodyY - 1, bodyW - 4, bodyH - 5, 0.9)
}

function drawFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood, t: number) {
  const faceY = cy - 1

  if (mood === 'sleepy') {
    drawSleepyEyes(ctx, cx, faceY, t)
  } else if (mood === 'sick') {
    drawSickEyes(ctx, cx, faceY, t)
  } else {
    drawNormalEyes(ctx, cx, faceY, mood, t)
  }

  drawCheeks(ctx, cx, faceY + 4, mood)
  drawMouth(ctx, cx, faceY + 6, mood, t)
}

function drawNormalEyes(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood, t: number) {
  const eyeSpacing = 7
  const blinkCycle = (t * 0.7) % 4
  const isBlinking = blinkCycle > 3.85

  for (const side of [-1, 1]) {
    const ex = cx + side * eyeSpacing
    const ey = cy

    if (isBlinking) {
      ctx.fillStyle = EYE_PUPIL
      fillRect(ctx, ex - 2, ey, 5, 1)
    } else {
      ctx.fillStyle = EYE_WHITE
      fillRect(ctx, ex - 2, ey - 2, 5, 5)

      ctx.fillStyle = EYE_PUPIL
      const lookX = mood === 'hungry' ? -side : 0
      fillRect(ctx, ex - 1 + lookX, ey - 1, 3, 3)

      ctx.fillStyle = EYE_SHINE
      fillRect(ctx, ex + (side > 0 ? 1 : -1), ey - 1, 1, 1)

      if (mood === 'content') {
        ctx.fillStyle = EYE_SHINE
        fillRect(ctx, ex - 1, ey + 1, 1, 1)
      }
    }
  }
}

function drawSleepyEyes(ctx: CanvasRenderingContext2D, cx: number, cy: number, _t: number) {
  const eyeSpacing = 7
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeSpacing
    ctx.fillStyle = EYE_PUPIL
    fillRect(ctx, ex - 2, cy - 1, 5, 1)
    fillRect(ctx, ex - 3, cy, 1, 1)
    fillRect(ctx, ex + 2, cy, 1, 1)
  }
}

function drawSickEyes(ctx: CanvasRenderingContext2D, cx: number, cy: number, _t: number) {
  const eyeSpacing = 7
  ctx.fillStyle = EYE_PUPIL
  for (const side of [-1, 1]) {
    const ex = cx + side * eyeSpacing
    fillRect(ctx, ex - 2, cy - 2, 1, 1)
    fillRect(ctx, ex - 1, cy - 1, 1, 1)
    fillRect(ctx, ex, cy, 1, 1)
    fillRect(ctx, ex + 1, cy - 1, 1, 1)
    fillRect(ctx, ex + 2, cy - 2, 1, 1)

    fillRect(ctx, ex - 2, cy, 1, 1)
    fillRect(ctx, ex - 1, cy + 1, 1, 1)
    fillRect(ctx, ex + 1, cy + 1, 1, 1)
    fillRect(ctx, ex + 2, cy, 1, 1)
  }
}

function drawCheeks(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood) {
  const cheekSpacing = 11
  ctx.fillStyle = mood === 'sick' ? BLUSH_SICK : CHEEK_COLOR
  const alpha = mood === 'sick' ? 0.6 : 0.7

  ctx.globalAlpha = alpha
  for (const side of [-1, 1]) {
    fillRect(ctx, cx + side * cheekSpacing - 1, cy - 1, 3, 2)
  }
  ctx.globalAlpha = 1
}

function drawMouth(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood, _t: number) {
  ctx.fillStyle = MOUTH_COLOR

  switch (mood) {
    case 'content':
      fillRect(ctx, cx - 2, cy, 5, 1)
      fillRect(ctx, cx - 3, cy - 1, 1, 1)
      fillRect(ctx, cx + 3, cy - 1, 1, 1)
      break
    case 'hungry':
      fillRect(ctx, cx - 2, cy, 4, 2)
      ctx.fillStyle = '#5a2030'
      fillRect(ctx, cx - 1, cy, 2, 1)
      break
    case 'messy':
      fillRect(ctx, cx - 2, cy, 5, 1)
      break
    case 'sick':
      fillRect(ctx, cx - 2, cy + 1, 5, 1)
      fillRect(ctx, cx - 3, cy, 1, 1)
      fillRect(ctx, cx + 3, cy, 1, 1)
      break
    case 'sleepy':
      fillRect(ctx, cx - 1, cy, 3, 1)
      break
  }
}

function drawLimbs(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood, t: number, frame: number) {
  ctx.fillStyle = BODY_COLOR

  const armWave = mood === 'content' ? Math.sin(t * 3) * 2 : 0
  const armY = cy + 2

  fillRect(ctx, cx - 14, armY - 1 + Math.round(armWave), 3, 4)
  fillRect(ctx, cx + 12, armY - 1 - Math.round(armWave), 3, 4)

  if (mood === 'content' && frame === 1) {
    fillRect(ctx, cx - 15, armY - 2 + Math.round(armWave), 2, 2)
    fillRect(ctx, cx + 14, armY - 2 - Math.round(armWave), 2, 2)
  }

  const feetY = cy + 12
  const walkOffset = mood === 'sleepy' ? 0 : frame

  fillRect(ctx, cx - 6 - walkOffset, feetY, 4, 3)
  fillRect(ctx, cx + 3 + walkOffset, feetY, 4, 3)

  ctx.fillStyle = '#52526a'
  fillRect(ctx, cx - 5 - walkOffset, feetY + 2, 2, 1)
  fillRect(ctx, cx + 4 + walkOffset, feetY + 2, 2, 1)
}

function drawMoodEffects(ctx: CanvasRenderingContext2D, cx: number, cy: number, mood: PetMood, t: number) {
  switch (mood) {
    case 'content':
      drawHearts(ctx, cx, cy, t)
      drawSparkles(ctx, cx, cy, t)
      break
    case 'hungry':
      drawHungerCrumbs(ctx, cx, cy, t)
      break
    case 'sick':
      drawSweatDrops(ctx, cx, cy, t)
      break
    case 'sleepy':
      drawZzz(ctx, cx, cy, t)
      break
    case 'messy':
      drawMessySwirls(ctx, cx, cy, t)
      break
  }
}

function drawHearts(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.fillStyle = HEART_COLOR
  const phase = (t * 1.5) % 3

  if (phase < 1.5) {
    const hx = cx + 16
    const hy = cy - 10 - phase * 4
    ctx.globalAlpha = 1 - phase / 1.5
    fillRect(ctx, hx, hy, 1, 1)
    fillRect(ctx, hx + 2, hy, 1, 1)
    fillRect(ctx, hx - 1, hy + 1, 2, 1)
    fillRect(ctx, hx + 2, hy + 1, 2, 1)
    fillRect(ctx, hx - 1, hy + 2, 5, 1)
    fillRect(ctx, hx, hy + 3, 3, 1)
    fillRect(ctx, hx + 1, hy + 4, 1, 1)
    ctx.globalAlpha = 1
  }
}

function drawSparkles(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.fillStyle = SPARKLE_COLOR
  const sparklePhase = (t * 2) % 2

  if (sparklePhase < 1) {
    const sx = cx - 18
    const sy = cy - 12 + Math.sin(t * 4) * 2
    ctx.globalAlpha = 0.8
    fillRect(ctx, sx, sy, 1, 3)
    fillRect(ctx, sx - 1, sy + 1, 3, 1)
    ctx.globalAlpha = 1
  }
}

function drawSweatDrops(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.fillStyle = SWEAT_COLOR
  const drop = (t * 2) % 2

  const dx = cx + 14
  const dy = cy - 8 + drop * 6
  ctx.globalAlpha = Math.max(0, 1 - drop / 2)
  fillRect(ctx, dx, dy, 2, 1)
  fillRect(ctx, dx, dy + 1, 2, 2)
  fillRect(ctx, dx + 1, dy + 3, 1, 1)
  ctx.globalAlpha = 1
}

function drawZzz(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.fillStyle = ZZZ_COLOR
  const phase = (t * 0.8) % 3

  const sizes = [
    { x: cx + 14, y: cy - 8, s: 3 },
    { x: cx + 18, y: cy - 14, s: 4 },
    { x: cx + 22, y: cy - 20, s: 5 },
  ]

  for (let i = 0; i < sizes.length; i++) {
    if (phase > i * 0.8) {
      const { x, y, s } = sizes[i]
      const alpha = Math.min(1, (phase - i * 0.8) * 2)
      ctx.globalAlpha = alpha * 0.7
      ctx.font = `bold ${s}px monospace`
      ctx.fillText('z', x, y + Math.sin(t + i) * 1.5)
    }
  }
  ctx.globalAlpha = 1
}

function drawHungerCrumbs(ctx: CanvasRenderingContext2D, _cx: number, cy: number, t: number) {
  ctx.fillStyle = CRUMB_COLOR
  ctx.globalAlpha = 0.5

  const crumbs = [
    { xOff: -20, yOff: 8 },
    { xOff: -16, yOff: 12 },
    { xOff: 22, yOff: 10 },
  ]

  for (const crumb of crumbs) {
    const wiggle = Math.sin(t * 3 + crumb.xOff) * 0.5
    fillRect(ctx, _cx + crumb.xOff, cy + crumb.yOff + wiggle, 2, 2)
  }
  ctx.globalAlpha = 1
}

function drawMessySwirls(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number) {
  ctx.fillStyle = '#90a088'
  ctx.globalAlpha = 0.4

  const swirls = [
    { xOff: -14, yOff: -14 },
    { xOff: 16, yOff: -10 },
    { xOff: -10, yOff: -18 },
  ]

  for (let i = 0; i < swirls.length; i++) {
    const s = swirls[i]
    const floatY = Math.sin(t * 1.5 + i * 2) * 2
    fillRect(ctx, cx + s.xOff, cy + s.yOff + floatY, 3, 1)
    fillRect(ctx, cx + s.xOff + 2, cy + s.yOff + floatY - 1, 1, 1)
    fillRect(ctx, cx + s.xOff - 1, cy + s.yOff + floatY + 1, 1, 1)
  }
  ctx.globalAlpha = 1
}

function fillRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillRect(Math.round(x), Math.round(y), w, h)
}

function fillRoundedEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  squish: number,
) {
  const hw = w / 2
  const hh = h / 2
  for (let py = -hh; py <= hh; py++) {
    for (let px = -hw; px <= hw; px++) {
      const nx = px / hw
      const ny = py / hh
      const d = Math.pow(Math.abs(nx), 2 / squish) + Math.pow(Math.abs(ny), 2 / squish)
      if (d <= 1) {
        ctx.fillRect(Math.round(cx + px), Math.round(cy + py), 1, 1)
      }
    }
  }
}
