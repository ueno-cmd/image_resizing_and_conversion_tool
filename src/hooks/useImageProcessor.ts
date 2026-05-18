import { useCallback } from 'react'
import type { ImageFile, ConvertOptions, ConvertResult, ConvertStatus } from '../types'
import { drawCenterCrop, drawResizeToFit, encodeToBlob, compressToLimit } from '../lib/canvasUtils'

interface UseImageProcessorReturn {
  convertImage: (imageFile: ImageFile, options: ConvertOptions) => Promise<ConvertResult>
}

// HTMLImageElement を生成して src の読み込みを待つ
function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('画像の読み込みに失敗しました'))
    img.src = src
  })
}

export function useImageProcessor(
  onStatusChange: (status: ConvertStatus) => void,
): UseImageProcessorReturn {
  const convertImage = useCallback(
    async (imageFile: ImageFile, options: ConvertOptions): Promise<ConvertResult> => {
      onStatusChange('processing')

      // PNG でサイズ上限が指定されている場合はエラー
      if (options.outputFormat === 'image/png' && options.maxSizeMb !== null) {
        onStatusChange('error')
        throw new Error(
          'PNGは可逆圧縮のためサイズ上限の指定ができません。JPEG または WebP に変更してください。',
        )
      }

      try {
        const img = await loadHtmlImage(imageFile.objectUrl)
        const canvas = document.createElement('canvas')

        // プリセット選択時はセンタークロップ、カスタムサイズ時はresizeToFit
        if (options.preset) {
          drawCenterCrop(canvas, img, options.preset.width, options.preset.height)
        } else if (options.customWidth && options.customHeight) {
          drawResizeToFit(canvas, img, options.customWidth, options.customHeight)
        } else {
          onStatusChange('error')
          throw new Error('SNSプリセットまたはカスタムサイズを選択してください')
        }

        let blob: Blob
        if (options.maxSizeMb !== null) {
          const maxBytes = options.maxSizeMb * 1024 * 1024
          blob = await compressToLimit(canvas, options.outputFormat, options.quality, maxBytes)
        } else {
          blob = await encodeToBlob(canvas, options.outputFormat, options.quality)
        }

        const objectUrl = URL.createObjectURL(blob)
        const result: ConvertResult = {
          blob,
          objectUrl,
          width: canvas.width,
          height: canvas.height,
          sizeBytes: blob.size,
          format: options.outputFormat,
        }

        onStatusChange('done')
        return result
      } catch (e) {
        onStatusChange('error')
        throw e
      }
    },
    [onStatusChange],
  )

  return { convertImage }
}
