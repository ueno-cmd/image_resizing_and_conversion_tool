import type { ConvertOptions } from '../types'

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

export function CustomSizeInput({ options, onOptionsChange }: Props) {
  const handleWidth = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    onOptionsChange({ ...options, customWidth: isNaN(val) ? null : val })
  }

  const handleHeight = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10)
    onOptionsChange({ ...options, customHeight: isNaN(val) ? null : val })
  }

  return (
    <div className="flex items-center gap-3">
      <div>
        <label htmlFor="custom-width" className="block text-sm text-gray-600 mb-1">
          幅（px）
        </label>
        <input
          id="custom-width"
          type="number"
          min={1}
          max={10000}
          value={options.customWidth ?? ''}
          onChange={handleWidth}
          className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="例: 1200"
        />
      </div>
      <span className="text-gray-400 mt-5">×</span>
      <div>
        <label htmlFor="custom-height" className="block text-sm text-gray-600 mb-1">
          高さ（px）
        </label>
        <input
          id="custom-height"
          type="number"
          min={1}
          max={10000}
          value={options.customHeight ?? ''}
          onChange={handleHeight}
          className="w-28 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          placeholder="例: 675"
        />
      </div>
    </div>
  )
}
