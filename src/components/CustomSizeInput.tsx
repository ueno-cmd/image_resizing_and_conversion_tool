import type { ConvertOptions } from '../types'

const MIN_PX = 1
const MAX_PX = 10000

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

// 入力値が有効なpx範囲かチェックする
function isValidPx(val: number): boolean {
  return val >= MIN_PX && val <= MAX_PX
}

export function CustomSizeInput({ options, onOptionsChange }: Props) {
  const handleWidth = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    onOptionsChange({ ...options, customWidth: isNaN(val) || !isValidPx(val) ? null : val })
  }

  const handleHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    onOptionsChange({ ...options, customHeight: isNaN(val) || !isValidPx(val) ? null : val })
  }

  const widthError =
    options.customWidth !== null && !isValidPx(options.customWidth)
      ? `1〜${MAX_PX.toLocaleString()}px の範囲で入力してください`
      : null

  const heightError =
    options.customHeight !== null && !isValidPx(options.customHeight)
      ? `1〜${MAX_PX.toLocaleString()}px の範囲で入力してください`
      : null

  return (
    <div className="flex items-start gap-3">
      <div>
        <label htmlFor="custom-width" className="block text-sm text-gray-600 mb-1">
          幅（px）
        </label>
        <input
          id="custom-width"
          type="number"
          min={MIN_PX}
          max={MAX_PX}
          value={options.customWidth ?? ''}
          onChange={handleWidth}
          className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="例: 1200"
        />
        {widthError && (
          <p role="alert" className="text-xs text-red-500 mt-1">{widthError}</p>
        )}
      </div>
      <span className="text-gray-400 mt-8">×</span>
      <div>
        <label htmlFor="custom-height" className="block text-sm text-gray-600 mb-1">
          高さ（px）
        </label>
        <input
          id="custom-height"
          type="number"
          min={MIN_PX}
          max={MAX_PX}
          value={options.customHeight ?? ''}
          onChange={handleHeight}
          className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="例: 675"
        />
        {heightError && (
          <p role="alert" className="text-xs text-red-500 mt-1">{heightError}</p>
        )}
      </div>
    </div>
  )
}
