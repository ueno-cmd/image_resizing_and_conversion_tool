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
        onClick={() => inputRef.current?.click()}
        role="button"
        aria-label="画像をドラッグ&ドロップするエリア"
        style={{
          background: isDragOver
            ? 'var(--accent-glow-strong)'
            : 'var(--bg-surface)',
          border: `2px dashed ${isDragOver ? 'var(--accent)' : 'var(--border)'}`,
          borderRadius: '12px',
          padding: '52px 24px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* フィルムスプロケット装飾 */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: '6px',
          background: `repeating-linear-gradient(
            90deg,
            transparent 0px,
            transparent 8px,
            var(--border-subtle) 8px,
            var(--border-subtle) 16px
          )`,
        }} />
        <div style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          height: '6px',
          background: `repeating-linear-gradient(
            90deg,
            transparent 0px,
            transparent 8px,
            var(--border-subtle) 8px,
            var(--border-subtle) 16px
          )`,
        }} />

        {/* アップロードアイコン */}
        <div style={{
          width: 48,
          height: 48,
          margin: '0 auto 16px',
          border: `1.5px solid ${isDragOver ? 'var(--accent)' : 'var(--text-muted)'}`,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isDragOver ? 'var(--accent)' : 'var(--text-muted)',
          transition: 'all 0.2s ease',
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>

        <p style={{
          fontSize: '15px',
          fontFamily: "'Noto Serif JP', serif",
          color: isDragOver ? 'var(--accent)' : 'var(--text-primary)',
          marginBottom: '8px',
          letterSpacing: '0.02em',
          transition: 'color 0.2s',
        }}>
          ここに画像をドラッグ＆ドロップ
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '16px' }}>または</p>

        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
          style={{
            padding: '8px 24px',
            background: 'transparent',
            border: '1px solid var(--accent)',
            borderRadius: '6px',
            color: 'var(--accent)',
            fontSize: '13px',
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '0.05em',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => {
            (e.target as HTMLButtonElement).style.background = 'var(--accent-glow)'
          }}
          onMouseLeave={e => {
            (e.target as HTMLButtonElement).style.background = 'transparent'
          }}
        >
          ファイルを選ぶ
        </button>

        <p style={{
          color: 'var(--text-muted)',
          fontSize: '11px',
          marginTop: '14px',
          letterSpacing: '0.08em',
          fontFamily: "'DM Mono', monospace",
        }}>
          JPEG · PNG · WEBP
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
          aria-label="ファイルを選択"
        />
      </div>

      {dropError && (
        <p role="alert" style={{
          marginTop: '8px',
          fontSize: '12px',
          color: 'var(--error)',
          fontFamily: "'DM Mono', monospace",
          padding: '8px 12px',
          background: 'var(--error-bg)',
          borderRadius: '6px',
          border: '1px solid rgba(224,90,74,0.2)',
        }}>
          ⚠ {dropError}
        </p>
      )}
    </div>
  )
}
