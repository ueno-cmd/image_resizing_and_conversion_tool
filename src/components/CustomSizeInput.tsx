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

const inputStyle: React.CSSProperties = {
  width: '100px',
  padding: '8px 12px',
  background: 'var(--bg-raised)',
  border: '1px solid var(--border)',
  borderRadius: '6px',
  color: 'var(--text-primary)',
  fontSize: '13px',
  fontFamily: "'DM Mono', monospace",
  outline: 'none',
  transition: 'border-color 0.15s',
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  fontFamily: "'DM Mono', monospace",
  color: 'var(--text-muted)',
  letterSpacing: '0.08em',
  marginBottom: '6px',
  textTransform: 'uppercase',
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
      ? `1〜${MAX_PX.toLocaleString()}px`
      : null

  const heightError =
    options.customHeight !== null && !isValidPx(options.customHeight)
      ? `1〜${MAX_PX.toLocaleString()}px`
      : null

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
      <div>
        <label htmlFor="custom-width" style={labelStyle}>幅 (px)</label>
        <input
          id="custom-width"
          type="number"
          min={MIN_PX}
          max={MAX_PX}
          value={options.customWidth ?? ''}
          onChange={handleWidth}
          placeholder="1200"
          style={{
            ...inputStyle,
            borderColor: widthError ? 'var(--error)' : 'var(--border)',
          }}
          onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={e => (e.target.style.borderColor = widthError ? 'var(--error)' : 'var(--border)')}
        />
        {widthError && (
          <p role="alert" style={{ fontSize: '11px', color: 'var(--error)', marginTop: '4px', fontFamily: "'DM Mono', monospace" }}>
            {widthError}
          </p>
        )}
      </div>

      <span style={{
        color: 'var(--text-muted)',
        fontSize: '18px',
        marginTop: '28px',
        fontFamily: "'DM Mono', monospace",
      }}>×</span>

      <div>
        <label htmlFor="custom-height" style={labelStyle}>高さ (px)</label>
        <input
          id="custom-height"
          type="number"
          min={MIN_PX}
          max={MAX_PX}
          value={options.customHeight ?? ''}
          onChange={handleHeight}
          placeholder="675"
          style={{
            ...inputStyle,
            borderColor: heightError ? 'var(--error)' : 'var(--border)',
          }}
          onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={e => (e.target.style.borderColor = heightError ? 'var(--error)' : 'var(--border)')}
        />
        {heightError && (
          <p role="alert" style={{ fontSize: '11px', color: 'var(--error)', marginTop: '4px', fontFamily: "'DM Mono', monospace" }}>
            {heightError}
          </p>
        )}
      </div>
    </div>
  )
}
