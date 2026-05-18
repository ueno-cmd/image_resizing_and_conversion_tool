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

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-3xl mx-auto py-10 px-4 space-y-6">
        {/* ヘッダー */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">SNS画像変換ツール</h1>
          <p className="text-sm text-gray-500 mt-1">
            あなたの画像はサーバーに送られません。すべての処理はブラウザ内で完結します。
          </p>
        </div>

        {/* DropZone */}
        <DropZone onImageLoaded={handleImageLoaded} />

        {/* プリセット選択（画像が読み込まれた後に表示） */}
        {imageFile && (
          <>
            <PresetSelector options={convertOptions} onOptionsChange={setConvertOptions} />
            <ConvertOptionsPanel options={convertOptions} onOptionsChange={setConvertOptions} />

            {/* 変換ボタン */}
            <button
              type="button"
              onClick={handleConvert}
              disabled={!canConvert}
              className="w-full py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {convertStatus === 'processing' ? '変換中…' : '変換する'}
            </button>

            {/* エラー表示 */}
            {convertError && (
              <p role="alert" className="text-sm text-red-500">
                {convertError}
              </p>
            )}

            {/* プレビュー */}
            <PreviewPanel imageFile={imageFile} convertResult={convertResult} />

            {/* ダウンロード */}
            <DownloadButton convertResult={convertResult} />
          </>
        )}
      </div>
    </div>
  )
}
