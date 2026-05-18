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

const sectionLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontFamily: "'DM Mono', monospace",
  color: 'var(--text-muted)',
  letterSpacing: '0.08em',
  marginBottom: '8px',
  textTransform: 'uppercase',
}

export function ConvertOptionsPanel({ options, onOptionsChange }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const isPng = options.outputFormat === 'image/png'

  return (
    <div style={{
      border: '1px solid var(--border)',
      borderRadius: '10px',
      overflow: 'hidden',
    }}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          background: 'var(--bg-surface)',
          border: 'none',
          cursor: 'pointer',
          transition: 'background 0.15s',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-raised)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
      >
        <span style={{
          fontSize: '12px',
          fontFamily: "'DM Mono', monospace",
          color: 'var(--text-secondary)',
          letterSpacing: '0.06em',
        }}>
          詳細設定
        </span>
        <span style={{
          fontSize: '10px',
          color: 'var(--text-muted)',
          fontFamily: "'DM Mono', monospace",
          transition: 'transform 0.2s',
          display: 'inline-block',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>▼</span>
      </button>

      {isOpen && (
        <div className="animate-fade-slide" style={{
          padding: '16px',
          background: 'var(--bg-raised)',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}>
          {/* 出力形式 */}
          <div>
            <span style={sectionLabelStyle}>出力形式</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              {FORMAT_OPTIONS.map((fmt) => {
                const isSelected = options.outputFormat === fmt.value
                return (
                  <button
                    key={fmt.value}
                    type="button"
                    onClick={() => onOptionsChange({ ...options, outputFormat: fmt.value, maxSizeMb: null })}
                    aria-pressed={isSelected}
                    style={{
                      padding: '6px 16px',
                      borderRadius: '6px',
                      border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                      background: isSelected ? 'var(--accent-glow)' : 'var(--bg-surface)',
                      color: isSelected ? 'var(--accent)' : 'var(--text-secondary)',
                      fontSize: '12px',
                      fontFamily: "'DM Mono', monospace",
                      letterSpacing: '0.04em',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {fmt.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 品質スライダー */}
          {!isPng && (
            <div>
              <label htmlFor="quality-slider" style={sectionLabelStyle}>
                品質 &mdash; {Math.round(options.quality * 100)}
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
                style={{ width: '100%' }}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '4px',
                fontSize: '10px',
                fontFamily: "'DM Mono', monospace",
                color: 'var(--text-muted)',
                letterSpacing: '0.04em',
              }}>
                <span>低品質 · 軽量</span>
                <span>高品質 · 重め</span>
              </div>
            </div>
          )}

          {/* ファイルサイズ上限 */}
          <div>
            <label htmlFor="max-size" style={sectionLabelStyle}>
              サイズ上限 (MB)
            </label>
            {isPng && (
              <p role="alert" style={{
                fontSize: '11px',
                color: 'var(--warning)',
                background: 'var(--warning-bg)',
                border: '1px solid rgba(212,151,42,0.25)',
                borderRadius: '6px',
                padding: '6px 10px',
                marginBottom: '8px',
                fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.02em',
              }}>
                PNG は可逆圧縮のためサイズ上限は指定できません。JPEG または WebP をお選びください。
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
              style={{
                width: '140px',
                padding: '8px 12px',
                background: isPng ? 'var(--bg-surface)' : 'var(--bg-raised)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                color: isPng ? 'var(--text-muted)' : 'var(--text-primary)',
                fontSize: '13px',
                fontFamily: "'DM Mono', monospace",
                outline: 'none',
                cursor: isPng ? 'not-allowed' : 'text',
                opacity: isPng ? 0.5 : 1,
              }}
              onFocus={e => { if (!isPng) e.target.style.borderColor = 'var(--accent)' }}
              onBlur={e => (e.target.style.borderColor = 'var(--border)')}
            />
          </div>
        </div>
      )}
    </div>
  )
}
