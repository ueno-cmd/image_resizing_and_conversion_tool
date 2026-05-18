import type { PresetConfig, ConvertOptions } from '../types'
import { PRESETS } from '../lib/presets'
import { CustomSizeInput } from './CustomSizeInput'

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

// SNSごとのバッジカラー
const SNS_COLOR: Record<string, string> = {
  x: '#e8e8e8',
  instagram: '#e4a0c8',
  note: '#5aaa78',
  youtube: '#e05a4a',
  line: '#4aaa60',
}

function getSnsBadgeColor(id: string): string {
  const key = Object.keys(SNS_COLOR).find(k => id.startsWith(k))
  return key ? SNS_COLOR[key] : 'var(--text-muted)'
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
      <h2 style={{
        fontFamily: "'Noto Serif JP', serif",
        fontSize: '13px',
        letterSpacing: '0.12em',
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        marginBottom: '12px',
      }}>
        SNS プリセット
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
      }}>
        {PRESETS.map((preset) => {
          const isSelected = !useCustomSize && options.preset?.id === preset.id
          const badgeColor = getSnsBadgeColor(preset.id)
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => selectPreset(preset)}
              disabled={useCustomSize}
              aria-pressed={isSelected}
              style={{
                padding: '10px 12px',
                background: isSelected ? 'var(--accent-glow)' : 'var(--bg-surface)',
                border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: '8px',
                textAlign: 'left',
                cursor: useCustomSize ? 'not-allowed' : 'pointer',
                opacity: useCustomSize ? 0.35 : 1,
                transition: 'all 0.15s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={e => {
                if (!useCustomSize && !isSelected) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent-dim)'
                  ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)'
                }
              }}
              onMouseLeave={e => {
                if (!useCustomSize && !isSelected) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
                  ;(e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-surface)'
                }
              }}
            >
              {/* 選択時のアクセントバー */}
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '3px',
                  height: '100%',
                  background: 'var(--accent)',
                  borderRadius: '8px 0 0 8px',
                }} />
              )}
              <div style={{ paddingLeft: isSelected ? '6px' : 0, transition: 'padding 0.15s' }}>
                {/* SNSバッジ */}
                <span style={{
                  display: 'inline-block',
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: badgeColor,
                  marginRight: '6px',
                  verticalAlign: 'middle',
                  marginBottom: '1px',
                }} />
                <span style={{
                  fontSize: '12px',
                  fontFamily: "'DM Mono', monospace",
                  color: isSelected ? 'var(--accent)' : 'var(--text-primary)',
                  letterSpacing: '-0.01em',
                }}>
                  {preset.name}
                </span>
                <div style={{
                  fontSize: '10px',
                  fontFamily: "'DM Mono', monospace",
                  color: 'var(--text-muted)',
                  marginTop: '4px',
                  letterSpacing: '0.02em',
                }}>
                  {preset.width} × {preset.height}
                  <span style={{ marginLeft: '6px', color: 'var(--text-muted)', opacity: 0.7 }}>
                    {preset.aspectRatio}
                  </span>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* カスタムサイズトグル */}
      <div style={{ marginTop: '14px' }}>
        <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          width: 'fit-content',
        }}>
          <input
            type="checkbox"
            checked={useCustomSize}
            onChange={toggleCustomSize}
            style={{ accentColor: 'var(--accent)', width: 14, height: 14 }}
          />
          <span style={{
            fontSize: '12px',
            fontFamily: "'DM Mono', monospace",
            color: 'var(--text-secondary)',
            letterSpacing: '0.04em',
          }}>
            カスタムサイズを使う
          </span>
        </label>

        {useCustomSize && (
          <div style={{ marginTop: '12px' }} className="animate-fade-slide">
            <CustomSizeInput options={options} onOptionsChange={onOptionsChange} />
          </div>
        )}
      </div>
    </div>
  )
}
