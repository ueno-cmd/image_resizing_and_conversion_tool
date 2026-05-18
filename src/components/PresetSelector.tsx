import type { PresetConfig, ConvertOptions } from '../types'
import { PRESETS } from '../lib/presets'
import { CustomSizeInput } from './CustomSizeInput'

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

export function PresetSelector({ options, onOptionsChange }: Props) {
  // カスタムサイズモードかどうかを親stateから導出する（二重管理を避ける）
  const useCustomSize = options.preset === null && (
    options.customWidth !== null || options.customHeight !== null
  )

  const selectPreset = (preset: PresetConfig) => {
    onOptionsChange({
      ...options,
      preset,
      customWidth: null,
      customHeight: null,
    })
  }

  const toggleCustomSize = () => {
    if (!useCustomSize) {
      onOptionsChange({ ...options, preset: null, customWidth: null, customHeight: null })
    } else {
      onOptionsChange({ ...options, customWidth: null, customHeight: null })
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-700 mb-3">SNSプリセット</h2>
      <div className="grid grid-cols-3 gap-3">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => {
              selectPreset(preset)
            }}
            disabled={useCustomSize}
            className={`
              p-3 rounded-lg border-2 text-left transition-colors
              ${!useCustomSize && options.preset?.id === preset.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300 bg-white'
              }
              ${useCustomSize ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
            `}
            aria-pressed={!useCustomSize && options.preset?.id === preset.id}
          >
            <p className="font-medium text-sm text-gray-800">{preset.name}</p>
            <p className="text-xs text-gray-500 mt-1">{preset.description}</p>
            <p className="text-xs text-gray-400">{preset.aspectRatio}</p>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <label className="flex items-center gap-2 cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={useCustomSize}
            onChange={toggleCustomSize}
            className="w-4 h-4 accent-blue-500"
          />
          <span className="text-sm text-gray-600">カスタムサイズを使う</span>
        </label>

        {useCustomSize && (
          <div className="mt-3">
            <CustomSizeInput options={options} onOptionsChange={onOptionsChange} />
          </div>
        )}
      </div>
    </div>
  )
}
