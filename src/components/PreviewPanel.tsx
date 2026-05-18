import type { ImageFile, ConvertResult } from '../types'
import { formatFileSize } from '../lib/formatConverter'

interface Props {
  imageFile: ImageFile
  convertResult: ConvertResult | null
}

function ImageCard({
  label,
  src,
  width,
  height,
  sizeBytes,
}: {
  label: string
  src: string
  width: number
  height: number
  sizeBytes: number
}) {
  return (
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-600 mb-2">{label}</p>
      <img
        src={src}
        alt={label}
        className="w-full max-h-64 object-contain rounded-lg border border-gray-200 bg-gray-50"
      />
      <p className="text-xs text-gray-500 mt-2">
        {width} × {height} px ／ {formatFileSize(sizeBytes)}
      </p>
    </div>
  )
}

export function PreviewPanel({ imageFile, convertResult }: Props) {
  return (
    <div className="flex gap-6">
      <ImageCard
        label="変換前"
        src={imageFile.objectUrl}
        width={imageFile.width}
        height={imageFile.height}
        sizeBytes={imageFile.sizeBytes}
      />
      {convertResult && (
        <ImageCard
          label="変換後"
          src={convertResult.objectUrl}
          width={convertResult.width}
          height={convertResult.height}
          sizeBytes={convertResult.sizeBytes}
        />
      )}
    </div>
  )
}
