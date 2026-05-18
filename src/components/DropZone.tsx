import { useRef } from 'react'
import type { ImageFile } from '../types'
import { useDropHandler } from '../hooks/useDropHandler'

interface Props {
  onImageLoaded: (imageFile: ImageFile) => void
}

export function DropZone({ onImageLoaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const {
    isDragOver,
    dropError,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileSelect,
  } = useDropHandler(onImageLoaded)

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
          ${isDragOver
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
          }
        `}
        onClick={() => inputRef.current?.click()}
        role="button"
        aria-label="画像をドラッグ&ドロップするエリア"
      >
        <p className="text-lg text-gray-600 font-medium">
          ここに画像をドラッグ＆ドロップ
        </p>
        <p className="text-gray-400 my-2">または</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            inputRef.current?.click()
          }}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          ファイルを選ぶ
        </button>
        <p className="text-sm text-gray-400 mt-3">対応形式：JPEG・PNG・WebP</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileSelect}
          aria-label="ファイルを選択"
        />
      </div>
      {dropError && (
        <p role="alert" className="mt-2 text-sm text-red-500">
          {dropError}
        </p>
      )}
    </div>
  )
}
