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
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{
        fontSize: '11px',
        fontFamily: "'DM Mono', monospace",
        color: 'var(--text-muted)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        marginBottom: '8px',
      }}>
        {label}
      </p>
      <div style={{
        border: '1px solid var(--border)',
        borderRadius: '8px',
        overflow: 'hidden',
        background: 'var(--bg-surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '140px',
      }}>
        <img
          src={src}
          alt={label}
          style={{
            width: '100%',
            maxHeight: '240px',
            objectFit: 'contain',
            display: 'block',
          }}
        />
      </div>
      <p style={{
        fontSize: '11px',
        fontFamily: "'DM Mono', monospace",
        color: 'var(--text-muted)',
        marginTop: '6px',
        letterSpacing: '0.02em',
      }}>
        {width} × {height}
        <span style={{ marginLeft: '8px', color: 'var(--accent)', opacity: 0.8 }}>
          {formatFileSize(sizeBytes)}
        </span>
      </p>
    </div>
  )
}

export function PreviewPanel({ imageFile, convertResult }: Props) {
  return (
    <div style={{ display: 'flex', gap: '16px' }}>
      <ImageCard
        label="変換前"
        src={imageFile.objectUrl}
        width={imageFile.width}
        height={imageFile.height}
        sizeBytes={imageFile.sizeBytes}
      />
      {convertResult && (
        <>
          <div style={{
            width: '1px',
            alignSelf: 'stretch',
            background: 'var(--border)',
            flexShrink: 0,
          }} />
          <ImageCard
            label="変換後"
            src={convertResult.objectUrl}
            width={convertResult.width}
            height={convertResult.height}
            sizeBytes={convertResult.sizeBytes}
          />
        </>
      )}
    </div>
  )
}
