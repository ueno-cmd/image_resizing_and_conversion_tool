import { describe, it, expect } from 'vitest'
import { getOutputExtension, getOutputMimeType, formatFileSize, generateFileName } from '../lib/formatConverter'

describe('getOutputExtension', () => {
  it('image/jpeg → "jpg" を返すこと', () => {
    expect(getOutputExtension('image/jpeg')).toBe('jpg')
  })

  it('image/png → "png" を返すこと', () => {
    expect(getOutputExtension('image/png')).toBe('png')
  })

  it('image/webp → "webp" を返すこと', () => {
    expect(getOutputExtension('image/webp')).toBe('webp')
  })
})

describe('getOutputMimeType', () => {
  it('jpg → "image/jpeg" を返すこと', () => {
    expect(getOutputMimeType('jpg')).toBe('image/jpeg')
  })

  it('png → "image/png" を返すこと', () => {
    expect(getOutputMimeType('png')).toBe('image/png')
  })

  it('webp → "image/webp" を返すこと', () => {
    expect(getOutputMimeType('webp')).toBe('image/webp')
  })

  it('jpeg → "image/jpeg" を返すこと', () => {
    expect(getOutputMimeType('jpeg')).toBe('image/jpeg')
  })

  it('不正な拡張子 → デフォルトで "image/jpeg" を返すこと', () => {
    expect(getOutputMimeType('unknown')).toBe('image/jpeg')
  })
})

describe('formatFileSize', () => {
  it('1024 * 1024 以上 → MB形式で返すこと', () => {
    expect(formatFileSize(1024 * 1024)).toBe('1.0 MB')
    expect(formatFileSize(1024 * 1024 * 2.5)).toBe('2.5 MB')
  })

  it('1024 未満 → KB形式で返すこと', () => {
    expect(formatFileSize(512)).toBe('1 KB')
    expect(formatFileSize(1024 * 340)).toBe('340 KB')
  })

  it('0 バイト → "0 KB" を返すこと', () => {
    expect(formatFileSize(0)).toBe('0 KB')
  })
})

describe('generateFileName', () => {
  it('image/jpeg → "converted_YYYYMMDD_HHMMSS.jpg" 形式を返すこと', () => {
    const result = generateFileName('image/jpeg')
    expect(result).toMatch(/^converted_\d{8}_\d{6}\.jpg$/)
  })

  it('image/png → "converted_YYYYMMDD_HHMMSS.png" 形式を返すこと', () => {
    const result = generateFileName('image/png')
    expect(result).toMatch(/^converted_\d{8}_\d{6}\.png$/)
  })

  it('image/webp → "converted_YYYYMMDD_HHMMSS.webp" 形式を返すこと', () => {
    const result = generateFileName('image/webp')
    expect(result).toMatch(/^converted_\d{8}_\d{6}\.webp$/)
  })
})
