import type { ConvertResult } from '../types'
import { generateFileName } from '../lib/formatConverter'

interface Props {
  convertResult: ConvertResult | null
}

export function DownloadButton({ convertResult }: Props) {
  if (!convertResult) return null

  const handleDownload = () => {
    const fileName = generateFileName(convertResult.format)
    const a = document.createElement('a')
    a.href = convertResult.objectUrl
    a.download = fileName
    a.click()
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="w-full py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors"
    >
      ダウンロード
    </button>
  )
}
