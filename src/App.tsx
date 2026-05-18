import { useState, useCallback } from 'react'
import type { ImageFile, ConvertOptions, ConvertResult, ConvertStatus } from './types'
import { useImageProcessor } from './hooks/useImageProcessor'
import { DropZone } from './components/DropZone'
import { PresetSelector } from './components/PresetSelector'
import { ConvertOptionsPanel } from './components/ConvertOptions'
import { PreviewPanel } from './components/PreviewPanel'
import { DownloadButton } from './components/DownloadButton'

const DEFAULT_OPTIONS: ConvertOptions = {
  preset: null,
  customWidth: null,
  customHeight: null,
  outputFormat: 'image/jpeg',
  quality: 0.9,
  maxSizeMb: null,
}

export default function App() {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null)
  const [convertOptions, setConvertOptions] = useState<ConvertOptions>(DEFAULT_OPTIONS)
  const [convertResult, setConvertResult] = useState<ConvertResult | null>(null)
  const [convertStatus, setConvertStatus] = useState<ConvertStatus>('idle')
  const [convertError, setConvertError] = useState<string | null>(null)

  const { convertImage } = useImageProcessor(setConvertStatus)

  const handleImageLoaded = useCallback((newImageFile: ImageFile) => {
    // 以前の入力画像・変換結果のObject URLを解放する
    if (imageFile) URL.revokeObjectURL(imageFile.objectUrl)
    if (convertResult) URL.revokeObjectURL(convertResult.objectUrl)
    setImageFile(newImageFile)
    setConvertResult(null)
    setConvertStatus('idle')
    setConvertError(null)
  }, [imageFile, convertResult])

  const handleConvert = async () => {
    if (!imageFile) return
    setConvertError(null)
    // 以前の変換結果のObject URLを解放する
    if (convertResult) URL.revokeObjectURL(convertResult.objectUrl)
    try {
      const result = await convertImage(imageFile, convertOptions)
      setConvertResult(result)
    } catch (e) {
      setConvertError(e instanceof Error ? e.message : '変換に失敗しました。別の画像をお試しください。')
    }
  }

  const canConvert =
    imageFile !== null &&
    convertStatus !== 'processing' &&
    (convertOptions.preset !== null ||
      (convertOptions.customWidth !== null && convertOptions.customHeight !== null))

  const isProcessing = convertStatus === 'processing'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '48px 24px 80px', display: 'flex', flexDirection: 'column', gap: '32px' }}>

        {/* ヘッダー */}
        <header>
          <h1 style={{
            fontFamily: "'Noto Serif JP', serif",
            fontSize: '22px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            letterSpacing: '0.06em',
            marginBottom: '8px',
          }}>
            SNS 画像変換
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '11px',
              fontFamily: "'DM Mono', monospace",
              color: 'var(--text-muted)',
              letterSpacing: '0.04em',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: '4px',
              padding: '3px 8px',
            }}>
              <span style={{
                width: '5px',
                height: '5px',
                borderRadius: '50%',
                background: 'var(--success)',
                display: 'inline-block',
              }} />
              BROWSER ONLY · NO UPLOAD
            </span>
          </div>
        </header>

        {/* DropZone */}
        <DropZone onImageLoaded={handleImageLoaded} />

        {/* 画像読み込み後のUI */}
        {imageFile && (
          <>
            {/* セクション区切り */}
            <div style={{ borderTop: '1px solid var(--border-subtle)' }} />

            <PresetSelector options={convertOptions} onOptionsChange={setConvertOptions} />

            <ConvertOptionsPanel options={convertOptions} onOptionsChange={setConvertOptions} />

            {/* 変換ボタン */}
            <button
              type="button"
              onClick={handleConvert}
              disabled={!canConvert}
              style={{
                width: '100%',
                padding: '14px',
                background: canConvert
                  ? (isProcessing ? 'transparent' : 'var(--bg-surface)')
                  : 'var(--bg-surface)',
                border: `1px solid ${canConvert ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: '8px',
                color: canConvert ? 'var(--accent)' : 'var(--text-muted)',
                fontSize: '13px',
                fontFamily: "'DM Mono', monospace",
                fontWeight: 500,
                letterSpacing: '0.1em',
                cursor: canConvert ? 'pointer' : 'not-allowed',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              className={isProcessing ? 'processing-shimmer' : undefined}
              onMouseEnter={e => {
                if (canConvert && !isProcessing) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-glow)'
                }
              }}
              onMouseLeave={e => {
                if (canConvert && !isProcessing) {
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-surface)'
                }
              }}
            >
              {isProcessing ? '現像中…' : '変換する'}
            </button>

            {/* エラー表示 */}
            {convertError && (
              <p role="alert" style={{
                fontSize: '12px',
                color: 'var(--error)',
                fontFamily: "'DM Mono', monospace",
                padding: '10px 14px',
                background: 'var(--error-bg)',
                borderRadius: '6px',
                border: '1px solid rgba(224,90,74,0.2)',
              }}>
                ⚠ {convertError}
              </p>
            )}

            {/* プレビュー */}
            <PreviewPanel imageFile={imageFile} convertResult={convertResult} />

            {/* ダウンロード */}
            {convertResult && (
              <div className="animate-fade-slide">
                <DownloadButton convertResult={convertResult} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
