import { LCD_HEIGHT, LCD_WIDTH } from './lcdConstants'
import { drawPet } from './drawPet'
import type { PetDrawState } from './types'
import type { PetSimState } from '../sim/petSim'

const LCD_BG = '#e8dcc8'
const LCD_BG2 = '#e0d4bc'
const BEZEL_OUTER = '#c8b8a0'
const BEZEL_INNER = '#d8ccb4'
const BAR_BG = 'rgba(60, 50, 40, 0.15)'
const BAR_HUNGER = '#f2a0b0'
const BAR_HAPPY = '#a0d8f0'
const BAR_CLEAN = '#b0e0a8'
const ICON_COLOR = '#6a5a4a'

export function deriveMood(sim: PetSimState): PetDrawState['mood'] {
  if (sim.sick) return 'sick'
  if (sim.hunger < 30) return 'hungry'
  if (sim.clean < 35) return 'messy'
  if (sim.happy < 25) return 'sleepy'
  return 'content'
}

export function drawLcdFrame(
  ctx: CanvasRenderingContext2D,
  sim: PetSimState,
  animT: number,
): void {
  ctx.imageSmoothingEnabled = false

  drawBackground(ctx)
  drawBezel(ctx)

  const mood = deriveMood(sim)
  drawPet(ctx, { animT, mood, sim })

  drawScanlines(ctx)
  drawHud(ctx, sim)
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const grad = ctx.createLinearGradient(0, 0, 0, LCD_HEIGHT)
  grad.addColorStop(0, LCD_BG)
  grad.addColorStop(1, LCD_BG2)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT)
}

function drawBezel(ctx: CanvasRenderingContext2D) {
  ctx.strokeStyle = BEZEL_OUTER
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, LCD_WIDTH - 1, LCD_HEIGHT - 1)

  ctx.strokeStyle = BEZEL_INNER
  ctx.lineWidth = 1
  ctx.strokeRect(2.5, 2.5, LCD_WIDTH - 5, LCD_HEIGHT - 5)

  ctx.fillStyle = BEZEL_OUTER
  ctx.fillRect(3, 3, 2, 2)
  ctx.fillRect(LCD_WIDTH - 5, 3, 2, 2)
  ctx.fillRect(3, LCD_HEIGHT - 5, 2, 2)
  ctx.fillRect(LCD_WIDTH - 5, LCD_HEIGHT - 5, 2, 2)
}

function drawScanlines(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.025)'
  for (let y = 0; y < LCD_HEIGHT; y += 2) {
    ctx.fillRect(0, y, LCD_WIDTH, 1)
  }
}

function drawHud(ctx: CanvasRenderingContext2D, sim: PetSimState) {
  const y0 = LCD_HEIGHT - 8
  const barH = 3
  const barW = 18

  drawMiniIcon(ctx, 6, y0 - 1, 'hunger')
  miniBar(ctx, 14, y0, barW, barH, sim.hunger / 100, BAR_HUNGER)

  drawMiniIcon(ctx, 38, y0 - 1, 'happy')
  miniBar(ctx, 46, y0, barW, barH, sim.happy / 100, BAR_HAPPY)

  drawMiniIcon(ctx, 70, y0 - 1, 'clean')
  miniBar(ctx, 78, y0, barW, barH, sim.clean / 100, BAR_CLEAN)
}

function drawMiniIcon(ctx: CanvasRenderingContext2D, x: number, y: number, type: string) {
  ctx.fillStyle = ICON_COLOR
  ctx.globalAlpha = 0.6

  if (type === 'hunger') {
    ctx.fillRect(x, y, 1, 3)
    ctx.fillRect(x + 1, y - 1, 1, 1)
    ctx.fillRect(x + 2, y, 1, 3)
    ctx.fillRect(x + 3, y + 1, 1, 2)
    ctx.fillRect(x + 1, y + 3, 3, 1)
  } else if (type === 'happy') {
    ctx.fillRect(x, y, 5, 1)
    ctx.fillRect(x, y, 1, 4)
    ctx.fillRect(x + 4, y, 1, 4)
    ctx.fillRect(x + 1, y + 2, 1, 1)
    ctx.fillRect(x + 3, y + 2, 1, 1)
    ctx.fillRect(x + 1, y + 3, 3, 1)
  } else if (type === 'clean') {
    ctx.fillRect(x + 1, y, 3, 1)
    ctx.fillRect(x, y + 1, 1, 2)
    ctx.fillRect(x + 4, y + 1, 1, 2)
    ctx.fillRect(x + 1, y + 3, 3, 1)
    ctx.fillRect(x + 2, y - 1, 1, 1)
  }

  ctx.globalAlpha = 1
}

function miniBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill01: number,
  color: string,
) {
  ctx.fillStyle = BAR_BG
  ctx.fillRect(x, y, w, h)

  ctx.fillStyle = color
  const fillW = Math.max(0, Math.round(w * fill01))
  ctx.fillRect(x, y, fillW, h)

  ctx.strokeStyle = 'rgba(60, 50, 40, 0.2)'
  ctx.lineWidth = 0.5
  ctx.strokeRect(x + 0.25, y + 0.25, w - 0.5, h - 0.5)
}
