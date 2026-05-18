import { describe, it, expect } from 'vitest'
import { PRESETS } from '../lib/presets'

describe('PRESETS', () => {
  it('9種類のプリセットが定義されていること', () => {
    expect(PRESETS).toHaveLength(9)
  })

  it('各プリセットが必須フィールドを持つこと', () => {
    for (const preset of PRESETS) {
      expect(preset.id).toBeTruthy()
      expect(preset.name).toBeTruthy()
      expect(preset.width).toBeGreaterThan(0)
      expect(preset.height).toBeGreaterThan(0)
      expect(preset.aspectRatio).toBeTruthy()
      expect(preset.description).toBeTruthy()
    }
  })

  it('X投稿（横長）が1200x675であること', () => {
    const preset = PRESETS.find(p => p.id === 'x-landscape')
    expect(preset?.width).toBe(1200)
    expect(preset?.height).toBe(675)
  })

  it('Instagram フィード（縦長）が1080x1350であること', () => {
    const preset = PRESETS.find(p => p.id === 'instagram-portrait')
    expect(preset?.width).toBe(1080)
    expect(preset?.height).toBe(1350)
  })

  it('IDが重複していないこと', () => {
    const ids = PRESETS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
