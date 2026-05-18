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
      style={{
        width: '100%',
        padding: '14px',
        background: 'var(--accent)',
        border: 'none',
        borderRadius: '8px',
        color: '#141414',
        fontSize: '13px',
        fontFamily: "'DM Mono', monospace",
        fontWeight: 500,
        letterSpacing: '0.1em',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-dim)'
        ;(e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 20px var(--accent-glow-strong)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent)'
        ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'
      }}
    >
      DOWNLOAD
    </button>
  )
}
