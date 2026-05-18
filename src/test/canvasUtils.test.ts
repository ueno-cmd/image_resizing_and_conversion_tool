import { describe, it, expect } from 'vitest'
import { calcCenterCropRegion, calcResizeToFitDimensions } from '../lib/canvasUtils'

describe('calcCenterCropRegion', () => {
  it('元画像が出力より横長の場合、左右がクロップされること', () => {
    const region = calcCenterCropRegion(1600, 900, 1200, 1200)
    expect(region.sx).toBeGreaterThan(0)
    expect(region.sy).toBe(0)
    expect(region.sw).toBeLessThan(1600)
    expect(region.sh).toBe(900)
  })

  it('元画像が出力より縦長の場合、上下がクロップされること', () => {
    const region = calcCenterCropRegion(900, 1600, 1200, 675)
    expect(region.sx).toBe(0)
    expect(region.sy).toBeGreaterThan(0)
    expect(region.sw).toBe(900)
    expect(region.sh).toBeLessThan(1600)
  })

  it('アスペクト比が同じ場合、クロップなしで全体が使われること', () => {
    const region = calcCenterCropRegion(1920, 1080, 1280, 720)
    expect(region.sx).toBe(0)
    expect(region.sy).toBe(0)
    expect(region.sw).toBe(1920)
    expect(region.sh).toBe(1080)
  })
})

describe('calcResizeToFitDimensions', () => {
  it('横長画像を縦長ボックスに収める場合、幅基準でスケールされること', () => {
    const dims = calcResizeToFitDimensions(1920, 1080, 800, 800)
    expect(dims.width).toBe(800)
    expect(dims.height).toBe(450)
  })

  it('縦長画像を横長ボックスに収める場合、高さ基準でスケールされること', () => {
    const dims = calcResizeToFitDimensions(1080, 1350, 800, 800)
    expect(dims.height).toBe(800)
    expect(dims.width).toBe(640)
  })
})
