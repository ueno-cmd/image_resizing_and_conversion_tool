import type { OutputFormat } from '../types'

// センタークロップに必要なソース領域を計算する（描画はしない）
export function calcCenterCropRegion(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const srcRatio = srcW / srcH
  const dstRatio = dstW / dstH

  let sw: number
  let sh: number

  if (srcRatio > dstRatio) {
    // 元画像が出力より横長 → 幅方向をクロップ
    sh = srcH
    sw = srcH * dstRatio
  } else {
    // 元画像が出力より縦長（または同比率）→ 高さ方向をクロップ
    sw = srcW
    sh = srcW / dstRatio
  }

  const sx = (srcW - sw) / 2
  const sy = (srcH - sh) / 2

  return { sx, sy, sw, sh }
}

// resizeToFit: アスペクト比を維持して指定ボックス内に収まる寸法を計算する
export function calcResizeToFitDimensions(
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number,
): { width: number; height: number } {
  const scale = Math.min(boxW / srcW, boxH / srcH)
  return {
    width: Math.round(srcW * scale),
    height: Math.round(srcH * scale),
  }
}

// Canvas を指定形式・品質で Blob に変換する（Promise でラップ）
export function encodeToBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Blobの生成に失敗しました'))
      },
      format,
      quality,
    )
  })
}

// センタークロップで src 画像を dstW x dstH の Canvas に描画する
export function drawCenterCrop(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  dstW: number,
  dstH: number,
): void {
  canvas.width = dstW
  canvas.height = dstH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D コンテキストの取得に失敗しました')

  const { sx, sy, sw, sh } = calcCenterCropRegion(img.naturalWidth, img.naturalHeight, dstW, dstH)
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dstW, dstH)
}

// resizeToFit で src 画像をボックス内に収めて Canvas に描画する
export function drawResizeToFit(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  boxW: number,
  boxH: number,
): void {
  const { width, height } = calcResizeToFitDimensions(
    img.naturalWidth,
    img.naturalHeight,
    boxW,
    boxH,
  )
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D コンテキストの取得に失敗しました')
  ctx.drawImage(img, 0, 0, width, height)
}

// サイズ上限（バイト）を満たすまで品質を下げながら再エンコードする
// PNG は非可逆圧縮不可のため quality ループは行わない（呼び出し側でガード）
export async function compressToLimit(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  initialQuality: number,
  maxBytes: number,
): Promise<Blob> {
  let quality = initialQuality
  const step = 0.1
  const minQuality = 0.1

  while (quality >= minQuality) {
    const blob = await encodeToBlob(canvas, format, quality)
    if (blob.size <= maxBytes) return blob
    quality = Math.round((quality - step) * 10) / 10
  }

  throw new Error(
    '指定のサイズまで圧縮できませんでした。上限値を大きくするか、PNG以外の形式をお試しください。',
  )
}
