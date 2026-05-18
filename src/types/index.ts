// 出力形式
export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp'

// 変換ステータス
export type ConvertStatus = 'idle' | 'processing' | 'done' | 'error'

// SNSプリセット設定
export interface PresetConfig {
  id: string
  name: string
  width: number
  height: number
  aspectRatio: string
  description: string
}

// 入力画像情報
export interface ImageFile {
  file: File
  objectUrl: string
  width: number
  height: number
  sizeBytes: number
}

// 変換オプション
export interface ConvertOptions {
  preset: PresetConfig | null
  customWidth: number | null
  customHeight: number | null
  outputFormat: OutputFormat
  quality: number        // 0.0〜1.0
  maxSizeMb: number | null  // nullは制限なし
}

// 変換結果
export interface ConvertResult {
  blob: Blob
  objectUrl: string
  width: number
  height: number
  sizeBytes: number
  format: OutputFormat
}
