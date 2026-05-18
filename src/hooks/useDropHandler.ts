import { useState, useCallback, DragEvent, ChangeEvent } from 'react'
import type { ImageFile } from '../types'

// 対応するMIMEタイプ
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
// ファイルサイズ上限（10MB）
const MAX_FILE_BYTES = 10 * 1024 * 1024

interface UseDropHandlerReturn {
  isDragOver: boolean
  dropError: string | null
  handleDragEnter: (e: DragEvent<HTMLElement>) => void
  handleDragLeave: (e: DragEvent<HTMLElement>) => void
  handleDragOver: (e: DragEvent<HTMLElement>) => void
  handleDrop: (e: DragEvent<HTMLElement>) => void
  handleFileSelect: (e: ChangeEvent<HTMLInputElement>) => void
}

// ファイルを読み込んで ImageFile を生成する
function loadImageFile(file: File): Promise<ImageFile> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        file,
        objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeBytes: file.size,
      })
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('画像の読み込みに失敗しました'))
    }
    img.src = objectUrl
  })
}

export function useDropHandler(
  onImageLoaded: (imageFile: ImageFile) => void,
): UseDropHandlerReturn {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dropError, setDropError] = useState<string | null>(null)

  const processFile = useCallback(
    async (file: File) => {
      setDropError(null)
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setDropError('JPEG・PNG・WebPのみ対応しています')
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        setDropError('ファイルサイズが大きすぎます（上限10MB）')
        return
      }
      try {
        const imageFile = await loadImageFile(file)
        onImageLoaded(imageFile)
      } catch {
        setDropError('画像の読み込みに失敗しました。別の画像をお試しください。')
      }
    },
    [onImageLoaded],
  )

  const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleFileSelect = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
      e.target.value = ''
    },
    [processFile],
  )

  return {
    isDragOver,
    dropError,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileSelect,
  }
}
