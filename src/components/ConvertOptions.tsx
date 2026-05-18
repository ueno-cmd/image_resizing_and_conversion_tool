import { useState } from 'react'
import type { ConvertOptions, OutputFormat } from '../types'

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

const FORMAT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'image/jpeg', label: 'JPEG' },
  { value: 'image/png', label: 'PNG' },
  { value: 'image/webp', label: 'WebP' },
]

export function ConvertOptionsPanel({ options, onOptionsChange }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const isPng = options.outputFormat === 'image/png'

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-medium text-gray-700">詳細設定</span>
        <span className="text-gray-400">{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className="p-4 space-y-4 bg-white">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">出力形式</p>
            <div className="flex gap-2">
              {FORMAT_OPTIONS.map((fmt) => (
                <button
                  key={fmt.value}
                  type="button"
                  onClick={() => onOptionsChange({ ...options, outputFormat: fmt.value, maxSizeMb: null })}
                  className={`
                    px-4 py-1.5 rounded-lg border text-sm transition-colors
                    ${options.outputFormat === fmt.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-blue-300'
                    }
                  `}
                  aria-pressed={options.outputFormat === fmt.value}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          {!isPng && (
            <div>
              <label htmlFor="quality-slider" className="block text-sm font-medium text-gray-700 mb-2">
                品質（JPEG/WebP）: {Math.round(options.quality * 100)}
              </label>
              <input
                id="quality-slider"
                type="range"
                min={10}
                max={100}
                value={Math.round(options.quality * 100)}
                onChange={(e) =>
                  onOptionsChange({ ...options, quality: parseInt(e.target.value, 10) / 100 })
                }
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>低品質（軽量）</span>
                <span>高品質（重め）</span>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="max-size" className="block text-sm font-medium text-gray-700 mb-2">
              ファイルサイズ上限（MB）
            </label>
            {isPng && (
              <p role="alert" className="text-xs text-amber-600 mb-2">
                PNGは可逆圧縮のためサイズ上限の指定ができません。JPEG または WebP に変更してください。
              </p>
            )}
            <input
              id="max-size"
              type="number"
              min={0.1}
              max={50}
              step={0.1}
              disabled={isPng}
              value={options.maxSizeMb ?? ''}
              onChange={(e) => {
                const val = parseFloat(e.target.value)
                onOptionsChange({ ...options, maxSizeMb: isNaN(val) ? null : val })
              }}
              placeholder="指定なし"
              className="w-36 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100 disabled:text-gray-400"
            />
          </div>
        </div>
      )}
    </div>
  )
}
