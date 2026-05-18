import type { OutputFormat } from '../types'

// OutputFormatからファイル拡張子を返す
export function getOutputExtension(format: OutputFormat): string {
  const map: Record<OutputFormat, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }
  return map[format]
}

// 拡張子からOutputFormatを返す
export function getOutputMimeType(ext: string): OutputFormat {
  const map: Record<string, OutputFormat> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
  }
  return map[ext] ?? 'image/jpeg'
}

// バイト数を「1.2 MB」「340 KB」形式の文字列に変換する
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${Math.round(bytes / 1024)} KB`
}

// ダウンロードファイル名を生成する（converted_YYYYMMDD_HHMMSS.拡張子）
export function generateFileName(format: OutputFormat): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const date =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  const time =
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `converted_${date}_${time}.${getOutputExtension(format)}`
}
