# SNS画像変換ツール 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ブラウザ完結・登録不要のSNS向け画像変換Webツールをゼロから実装する

**Architecture:** App.tsx が全ステート（imageFile・convertOptions・convertResult・convertStatus）を保持し、各コンポーネントへpropsで渡すフラット構成。画像処理はCanvas APIのみを使用し、サーバー送信は一切行わない。プリセット変換はセンタークロップ、カスタムサイズはresizeToFitを使用。

**Tech Stack:** React 19, TypeScript (strict), Vite, Tailwind CSS v3, Vitest

---

## ファイル構成マップ

### 新規作成
- `src/types/index.ts` — 共通型定義（ImageFile・PresetConfig・ConvertOptions・ConvertResult・ConvertStatus・OutputFormat）
- `src/lib/presets.ts` — SNSプリセット定義（9種）
- `src/lib/canvasUtils.ts` — Canvas APIラッパー（centerCrop・resizeToFit・encodeToBlob・compressToLimit）
- `src/lib/formatConverter.ts` — 形式変換ユーティリティ（getOutputExtension）
- `src/hooks/useDropHandler.ts` — ドロップ・ファイル選択イベント処理
- `src/hooks/useImageProcessor.ts` — 変換パイプライン
- `src/components/DropZone.tsx` — ドラッグ&ドロップエリア
- `src/components/PresetSelector.tsx` — SNSプリセット選択カードグリッド
- `src/components/CustomSizeInput.tsx` — カスタムサイズ入力フォーム
- `src/components/ConvertOptions.tsx` — 詳細設定（形式・品質・サイズ上限）
- `src/components/PreviewPanel.tsx` — 変換前後プレビュー比較
- `src/components/DownloadButton.tsx` — ダウンロードボタン
- `src/styles/index.css` — Tailwind CSSディレクティブ
- `src/App.tsx` — ルートコンポーネント（既存App.jsxをリネーム・全面書き換え）
- `tailwind.config.ts` — Tailwind設定
- `tsconfig.json` — TypeScript設定
- `vitest.config.ts` — Vitest設定
- `src/test/canvasUtils.test.ts` — canvasUtils単体テスト
- `src/test/presets.test.ts` — presets単体テスト
- `src/test/formatConverter.test.ts` — formatConverter単体テスト

### 削除
- `src/App.jsx` → `src/App.tsx` にリネーム（中身は全面書き換え）
- `src/main.jsx` → `src/main.tsx` にリネーム
- `src/App.css` — 削除（Tailwindに移行）

---

## Task 1: TypeScript・Tailwind CSS v3 のセットアップ

**Files:**
- Modify: `package.json`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Modify: `vite.config.js` → `vite.config.ts`
- Create: `src/styles/index.css`
- Modify: `src/main.jsx` → `src/main.tsx`
- Modify: `index.html`

- [ ] **Step 1: TypeScript・Tailwind CSS v3 をインストール**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
npm install -D typescript tailwindcss@^3 postcss autoprefixer @types/node
npx tailwindcss init -p
```

期待される出力: `tailwind.config.js` と `postcss.config.js` が生成される

- [ ] **Step 2: tailwind.config.js を tailwind.config.ts に置き換える**

`tailwind.config.js` を削除し、以下の内容で `tailwind.config.ts` を作成する:

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

export default config
```

- [ ] **Step 3: tailwind.config.js を削除する**

```bash
rm /mnt/storage/projects/image_resizing_and_conversion_tool/tailwind.config.js
```

- [ ] **Step 4: tsconfig.json を作成する**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: tsconfig.node.json を作成する**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts", "tailwind.config.ts"]
}
```

- [ ] **Step 6: vite.config.ts を作成する（既存の vite.config.js を置き換え）**

```bash
rm /mnt/storage/projects/image_resizing_and_conversion_tool/vite.config.js
```

以下の内容で `vite.config.ts` を作成する:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

- [ ] **Step 7: Tailwind CSSディレクティブファイルを作成する**

`src/styles/index.css` を作成する:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 8: src/main.jsx を src/main.tsx にリネームして書き換える**

```bash
rm /mnt/storage/projects/image_resizing_and_conversion_tool/src/main.jsx
```

`src/main.tsx` を作成する:

```typescript
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('root要素が見つかりません')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 9: 不要ファイルを削除する**

```bash
rm /mnt/storage/projects/image_resizing_and_conversion_tool/src/App.jsx
rm /mnt/storage/projects/image_resizing_and_conversion_tool/src/App.css
rm /mnt/storage/projects/image_resizing_and_conversion_tool/src/index.css
```

- [ ] **Step 10: App.tsx を仮作成してビルド確認する**

`src/App.tsx` を作成する:

```typescript
export default function App() {
  return <div className="p-4 text-gray-800">セットアップ確認中</div>
}
```

- [ ] **Step 11: 開発サーバーを起動してエラーがないか確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm run dev
```

期待される出力: `Local: http://localhost:5173/` が表示され、ブラウザで「セットアップ確認中」が見えること

- [ ] **Step 12: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add -A
git commit -m "chore: TypeScript・Tailwind CSS v3 のセットアップ"
```

---

## Task 2: 共通型定義（src/types/index.ts）

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: src/types/index.ts を作成する**

```typescript
// 出力形式
export type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp'

// 変換ステータス
export type ConvertStatus = 'idle' | 'processing' | 'done' | 'error'

// SNSプリセット設定
export interface PresetConfig {
  id: string
  name: string
  width: number
  height: number
  aspectRatio: string
  description: string
}

// 入力画像情報
export interface ImageFile {
  file: File
  objectUrl: string
  width: number
  height: number
  sizeBytes: number
}

// 変換オプション
export interface ConvertOptions {
  preset: PresetConfig | null
  customWidth: number | null
  customHeight: number | null
  outputFormat: OutputFormat
  quality: number        // 0.0〜1.0
  maxSizeMb: number | null  // nullは制限なし
}

// 変換結果
export interface ConvertResult {
  blob: Blob
  objectUrl: string
  width: number
  height: number
  sizeBytes: number
  format: OutputFormat
}
```

- [ ] **Step 2: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/types/index.ts
git commit -m "feat: 共通型定義を追加"
```

---

## Task 3: SNSプリセット定義（src/lib/presets.ts）とテスト

**Files:**
- Create: `src/lib/presets.ts`
- Create: `vitest.config.ts`
- Create: `src/test/presets.test.ts`

- [ ] **Step 1: Vitest をインストールする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
npm install -D vitest @vitest/ui
```

- [ ] **Step 2: vitest.config.ts を作成する**

```typescript
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

- [ ] **Step 3: package.json の scripts にテストコマンドを追加する**

`package.json` の `"scripts"` に以下を追加する:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: 失敗するテストを書く**

`src/test/presets.test.ts` を作成する:

```typescript
import { describe, it, expect } from 'vitest'
import { PRESETS } from '../lib/presets'

describe('PRESETS', () => {
  it('9種類のプリセットが定義されていること', () => {
    expect(PRESETS).toHaveLength(9)
  })

  it('各プリセットが必須フィールドを持つこと', () => {
    for (const preset of PRESETS) {
      expect(preset.id).toBeTruthy()
      expect(preset.name).toBeTruthy()
      expect(preset.width).toBeGreaterThan(0)
      expect(preset.height).toBeGreaterThan(0)
      expect(preset.aspectRatio).toBeTruthy()
      expect(preset.description).toBeTruthy()
    }
  })

  it('X投稿（横長）が1200x675であること', () => {
    const preset = PRESETS.find(p => p.id === 'x-landscape')
    expect(preset?.width).toBe(1200)
    expect(preset?.height).toBe(675)
  })

  it('Instagram フィード（縦長）が1080x1350であること', () => {
    const preset = PRESETS.find(p => p.id === 'instagram-portrait')
    expect(preset?.width).toBe(1080)
    expect(preset?.height).toBe(1350)
  })

  it('IDが重複していないこと', () => {
    const ids = PRESETS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
```

- [ ] **Step 5: テストが失敗することを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `Cannot find module '../lib/presets'` のエラーでFAIL

- [ ] **Step 6: src/lib/presets.ts を実装する**

```typescript
import type { PresetConfig } from '../types'

export const PRESETS: PresetConfig[] = [
  {
    id: 'x-landscape',
    name: 'X 投稿（横長）',
    width: 1200,
    height: 675,
    aspectRatio: '16:9',
    description: '推奨: 1200×675px',
  },
  {
    id: 'x-square',
    name: 'X 投稿（正方形）',
    width: 1200,
    height: 1200,
    aspectRatio: '1:1',
    description: '推奨: 1200×1200px',
  },
  {
    id: 'x-icon',
    name: 'X アイコン',
    width: 400,
    height: 400,
    aspectRatio: '1:1',
    description: '推奨: 400×400px',
  },
  {
    id: 'instagram-portrait',
    name: 'Instagram フィード（縦長）',
    width: 1080,
    height: 1350,
    aspectRatio: '4:5',
    description: '推奨: 1080×1350px',
  },
  {
    id: 'instagram-square',
    name: 'Instagram フィード（正方形）',
    width: 1080,
    height: 1080,
    aspectRatio: '1:1',
    description: '推奨: 1080×1080px',
  },
  {
    id: 'instagram-icon',
    name: 'Instagram アイコン',
    width: 320,
    height: 320,
    aspectRatio: '1:1',
    description: '推奨: 320×320px',
  },
  {
    id: 'note-thumbnail',
    name: 'note サムネイル',
    width: 1280,
    height: 670,
    aspectRatio: '1.91:1',
    description: '推奨: 1280×670px',
  },
  {
    id: 'youtube-thumbnail',
    name: 'YouTube サムネイル',
    width: 1280,
    height: 720,
    aspectRatio: '16:9',
    description: '推奨: 1280×720px',
  },
  {
    id: 'line-timeline',
    name: 'LINE タイムライン',
    width: 1040,
    height: 1040,
    aspectRatio: '1:1',
    description: '推奨: 1040×1040px',
  },
]
```

- [ ] **Step 7: テストが通ることを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `5 passed`

- [ ] **Step 8: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/lib/presets.ts src/test/presets.test.ts vitest.config.ts package.json
git commit -m "feat: SNSプリセット定義とVitestセットアップを追加"
```

---

## Task 4: 形式変換ユーティリティ（src/lib/formatConverter.ts）とテスト

**Files:**
- Create: `src/lib/formatConverter.ts`
- Create: `src/test/formatConverter.test.ts`

- [ ] **Step 1: 失敗するテストを書く**

`src/test/formatConverter.test.ts` を作成する:

```typescript
import { describe, it, expect } from 'vitest'
import { getOutputExtension, getOutputMimeType } from '../lib/formatConverter'

describe('getOutputExtension', () => {
  it('image/jpeg → "jpg" を返すこと', () => {
    expect(getOutputExtension('image/jpeg')).toBe('jpg')
  })

  it('image/png → "png" を返すこと', () => {
    expect(getOutputExtension('image/png')).toBe('png')
  })

  it('image/webp → "webp" を返すこと', () => {
    expect(getOutputExtension('image/webp')).toBe('webp')
  })
})

describe('getOutputMimeType', () => {
  it('jpg → "image/jpeg" を返すこと', () => {
    expect(getOutputMimeType('jpg')).toBe('image/jpeg')
  })

  it('png → "image/png" を返すこと', () => {
    expect(getOutputMimeType('png')).toBe('image/png')
  })

  it('webp → "image/webp" を返すこと', () => {
    expect(getOutputMimeType('webp')).toBe('image/webp')
  })
})
```

- [ ] **Step 2: テストが失敗することを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `Cannot find module '../lib/formatConverter'` のエラーでFAIL

- [ ] **Step 3: src/lib/formatConverter.ts を実装する**

```typescript
import type { OutputFormat } from '../types'

// OutputFormatからファイル拡張子を返す
export function getOutputExtension(format: OutputFormat): string {
  const map: Record<OutputFormat, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  }
  return map[format]
}

// 拡張子からOutputFormatを返す
export function getOutputMimeType(ext: string): OutputFormat {
  const map: Record<string, OutputFormat> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
  }
  return map[ext] ?? 'image/jpeg'
}

// バイト数を「1.2 MB」「340 KB」形式の文字列に変換する
export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  return `${Math.round(bytes / 1024)} KB`
}

// ダウンロードファイル名を生成する（converted_YYYYMMDD_HHMMSS.拡張子）
export function generateFileName(format: OutputFormat): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const date =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`
  const time =
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `converted_${date}_${time}.${getOutputExtension(format)}`
}
```

- [ ] **Step 4: テストが通ることを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `全テストPASS`

- [ ] **Step 5: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/lib/formatConverter.ts src/test/formatConverter.test.ts
git commit -m "feat: 形式変換ユーティリティを追加"
```

---

## Task 5: Canvas処理ユーティリティ（src/lib/canvasUtils.ts）とテスト

**Files:**
- Create: `src/lib/canvasUtils.ts`
- Create: `src/test/canvasUtils.test.ts`

- [ ] **Step 1: jsdom の Canvas サポートをインストールする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
npm install -D canvas
```

- [ ] **Step 2: 失敗するテストを書く**

`src/test/canvasUtils.test.ts` を作成する:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { calcCenterCropRegion, calcResizeToFitDimensions } from '../lib/canvasUtils'

describe('calcCenterCropRegion', () => {
  it('元画像が出力より横長の場合、左右がクロップされること', () => {
    // 元: 1600x900、出力: 1200x1200（正方形）
    const region = calcCenterCropRegion(1600, 900, 1200, 1200)
    // 高さ基準でクロップ: scaleは900/1200=0.75、srcW=1200*0.75=900
    expect(region.sx).toBeGreaterThan(0)  // 左端がカットされる
    expect(region.sy).toBe(0)
    expect(region.sw).toBeLessThan(1600)
    expect(region.sh).toBe(900)
  })

  it('元画像が出力より縦長の場合、上下がクロップされること', () => {
    // 元: 900x1600、出力: 1200x675（横長）
    const region = calcCenterCropRegion(900, 1600, 1200, 675)
    expect(region.sx).toBe(0)
    expect(region.sy).toBeGreaterThan(0)  // 上端がカットされる
    expect(region.sw).toBe(900)
    expect(region.sh).toBeLessThan(1600)
  })

  it('アスペクト比が同じ場合、クロップなしで全体が使われること', () => {
    // 元: 1920x1080、出力: 1280x720（どちらも16:9）
    const region = calcCenterCropRegion(1920, 1080, 1280, 720)
    expect(region.sx).toBe(0)
    expect(region.sy).toBe(0)
    expect(region.sw).toBe(1920)
    expect(region.sh).toBe(1080)
  })
})

describe('calcResizeToFitDimensions', () => {
  it('横長画像を縦長ボックスに収める場合、幅基準でスケールされること', () => {
    // 元: 1920x1080、ボックス: 800x800
    const dims = calcResizeToFitDimensions(1920, 1080, 800, 800)
    expect(dims.width).toBe(800)
    expect(dims.height).toBe(450)  // 800 * (1080/1920)
  })

  it('縦長画像を横長ボックスに収める場合、高さ基準でスケールされること', () => {
    // 元: 1080x1350、ボックス: 800x800
    const dims = calcResizeToFitDimensions(1080, 1350, 800, 800)
    expect(dims.height).toBe(800)
    expect(dims.width).toBe(640)  // 800 * (1080/1350)
  })
})
```

- [ ] **Step 3: テストが失敗することを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `Cannot find module '../lib/canvasUtils'` のエラーでFAIL

- [ ] **Step 4: src/lib/canvasUtils.ts を実装する**

```typescript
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
```

- [ ] **Step 5: テストが通ることを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `全テストPASS`

- [ ] **Step 6: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/lib/canvasUtils.ts src/test/canvasUtils.test.ts
git commit -m "feat: Canvas処理ユーティリティを追加"
```

---

## Task 6: useDropHandler フック

**Files:**
- Create: `src/hooks/useDropHandler.ts`

- [ ] **Step 1: src/hooks/useDropHandler.ts を作成する**

```typescript
import { useState, useCallback, DragEvent, ChangeEvent } from 'react'
import type { ImageFile } from '../types'

// 対応するMIMEタイプ
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
// ファイルサイズ上限（10MB）
const MAX_FILE_BYTES = 10 * 1024 * 1024

interface UseDropHandlerReturn {
  isDragOver: boolean
  dropError: string | null
  handleDragEnter: (e: DragEvent<HTMLElement>) => void
  handleDragLeave: (e: DragEvent<HTMLElement>) => void
  handleDragOver: (e: DragEvent<HTMLElement>) => void
  handleDrop: (e: DragEvent<HTMLElement>) => void
  handleFileSelect: (e: ChangeEvent<HTMLInputElement>) => void
}

// ファイルを読み込んで ImageFile を生成する
function loadImageFile(file: File): Promise<ImageFile> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        file,
        objectUrl,
        width: img.naturalWidth,
        height: img.naturalHeight,
        sizeBytes: file.size,
      })
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('画像の読み込みに失敗しました'))
    }
    img.src = objectUrl
  })
}

export function useDropHandler(
  onImageLoaded: (imageFile: ImageFile) => void,
): UseDropHandlerReturn {
  const [isDragOver, setIsDragOver] = useState(false)
  const [dropError, setDropError] = useState<string | null>(null)

  const processFile = useCallback(
    async (file: File) => {
      setDropError(null)
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setDropError('JPEG・PNG・WebPのみ対応しています')
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        setDropError('ファイルサイズが大きすぎます（上限10MB）')
        return
      }
      try {
        const imageFile = await loadImageFile(file)
        onImageLoaded(imageFile)
      } catch {
        setDropError('画像の読み込みに失敗しました。別の画像をお試しください。')
      }
    },
    [onImageLoaded],
  )

  const handleDragEnter = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile],
  )

  const handleFileSelect = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
      e.target.value = ''
    },
    [processFile],
  )

  return {
    isDragOver,
    dropError,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileSelect,
  }
}
```

- [ ] **Step 2: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/hooks/useDropHandler.ts
git commit -m "feat: useDropHandlerフックを追加"
```

---

## Task 7: useImageProcessor フック

**Files:**
- Create: `src/hooks/useImageProcessor.ts`

- [ ] **Step 1: src/hooks/useImageProcessor.ts を作成する**

```typescript
import { useCallback } from 'react'
import type { ImageFile, ConvertOptions, ConvertResult, ConvertStatus } from '../types'
import { drawCenterCrop, drawResizeToFit, encodeToBlob, compressToLimit } from '../lib/canvasUtils'

interface UseImageProcessorReturn {
  convertImage: (imageFile: ImageFile, options: ConvertOptions) => Promise<ConvertResult>
}

// HTMLImageElement を生成して src の読み込みを待つ
function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('画像の読み込みに失敗しました'))
    img.src = src
  })
}

export function useImageProcessor(
  onStatusChange: (status: ConvertStatus) => void,
): UseImageProcessorReturn {
  const convertImage = useCallback(
    async (imageFile: ImageFile, options: ConvertOptions): Promise<ConvertResult> => {
      onStatusChange('processing')

      // PNG でサイズ上限が指定されている場合はエラー
      if (options.outputFormat === 'image/png' && options.maxSizeMb !== null) {
        onStatusChange('error')
        throw new Error(
          'PNGは可逆圧縮のためサイズ上限の指定ができません。JPEG または WebP に変更してください。',
        )
      }

      try {
        const img = await loadHtmlImage(imageFile.objectUrl)
        const canvas = document.createElement('canvas')

        // プリセット選択時はセンタークロップ、カスタムサイズ時はresizeToFit
        if (options.preset) {
          drawCenterCrop(canvas, img, options.preset.width, options.preset.height)
        } else if (options.customWidth && options.customHeight) {
          drawResizeToFit(canvas, img, options.customWidth, options.customHeight)
        } else {
          onStatusChange('error')
          throw new Error('SNSプリセットまたはカスタムサイズを選択してください')
        }

        let blob: Blob
        if (options.maxSizeMb !== null) {
          const maxBytes = options.maxSizeMb * 1024 * 1024
          blob = await compressToLimit(canvas, options.outputFormat, options.quality, maxBytes)
        } else {
          blob = await encodeToBlob(canvas, options.outputFormat, options.quality)
        }

        const objectUrl = URL.createObjectURL(blob)
        const result: ConvertResult = {
          blob,
          objectUrl,
          width: canvas.width,
          height: canvas.height,
          sizeBytes: blob.size,
          format: options.outputFormat,
        }

        onStatusChange('done')
        return result
      } catch (e) {
        onStatusChange('error')
        throw e
      }
    },
    [onStatusChange],
  )

  return { convertImage }
}
```

- [ ] **Step 2: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/hooks/useImageProcessor.ts
git commit -m "feat: useImageProcessorフックを追加"
```

---

## Task 8: DropZone コンポーネント

**Files:**
- Create: `src/components/DropZone.tsx`

- [ ] **Step 1: src/components/DropZone.tsx を作成する**

```typescript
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
        className={`
          border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer
          ${isDragOver
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-50'
          }
        `}
        onClick={() => inputRef.current?.click()}
        role="button"
        aria-label="画像をドラッグ&ドロップするエリア"
      >
        <p className="text-lg text-gray-600 font-medium">
          ここに画像をドラッグ＆ドロップ
        </p>
        <p className="text-gray-400 my-2">または</p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            inputRef.current?.click()
          }}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          ファイルを選ぶ
        </button>
        <p className="text-sm text-gray-400 mt-3">対応形式：JPEG・PNG・WebP</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileSelect}
          aria-label="ファイルを選択"
        />
      </div>
      {dropError && (
        <p role="alert" className="mt-2 text-sm text-red-500">
          {dropError}
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/components/DropZone.tsx
git commit -m "feat: DropZoneコンポーネントを追加"
```

---

## Task 9: PresetSelector・CustomSizeInput コンポーネント

**Files:**
- Create: `src/components/PresetSelector.tsx`
- Create: `src/components/CustomSizeInput.tsx`

- [ ] **Step 1: src/components/PresetSelector.tsx を作成する**

```typescript
import { useState } from 'react'
import type { PresetConfig, ConvertOptions } from '../types'
import { PRESETS } from '../lib/presets'
import { CustomSizeInput } from './CustomSizeInput'

interface Props {
  options: ConvertOptions
  onOptionsChange: (options: ConvertOptions) => void
}

export function PresetSelector({ options, onOptionsChange }: Props) {
  const [useCustomSize, setUseCustomSize] = useState(false)

  const selectPreset = (preset: PresetConfig) => {
    onOptionsChange({
      ...options,
      preset,
      customWidth: null,
      customHeight: null,
    })
  }

  const toggleCustomSize = () => {
    const next = !useCustomSize
    setUseCustomSize(next)
    if (next) {
      onOptionsChange({ ...options, preset: null })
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
              setUseCustomSize(false)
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
```

- [ ] **Step 2: src/components/CustomSizeInput.tsx を作成する**

```typescript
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
```

- [ ] **Step 3: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/components/PresetSelector.tsx src/components/CustomSizeInput.tsx
git commit -m "feat: PresetSelectorとCustomSizeInputコンポーネントを追加"
```

---

## Task 10: ConvertOptions コンポーネント

**Files:**
- Create: `src/components/ConvertOptions.tsx`

- [ ] **Step 1: src/components/ConvertOptions.tsx を作成する**

```typescript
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
          {/* 出力形式 */}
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

          {/* JPEG/WebP 品質スライダー */}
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

          {/* ファイルサイズ上限 */}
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
```

- [ ] **Step 2: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/components/ConvertOptions.tsx
git commit -m "feat: ConvertOptionsPanelコンポーネントを追加"
```

---

## Task 11: PreviewPanel・DownloadButton コンポーネント

**Files:**
- Create: `src/components/PreviewPanel.tsx`
- Create: `src/components/DownloadButton.tsx`

- [ ] **Step 1: src/components/PreviewPanel.tsx を作成する**

```typescript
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
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-600 mb-2">{label}</p>
      <img
        src={src}
        alt={label}
        className="w-full max-h-64 object-contain rounded-lg border border-gray-200 bg-gray-50"
      />
      <p className="text-xs text-gray-500 mt-2">
        {width} × {height} px ／ {formatFileSize(sizeBytes)}
      </p>
    </div>
  )
}

export function PreviewPanel({ imageFile, convertResult }: Props) {
  return (
    <div className="flex gap-6">
      <ImageCard
        label="変換前"
        src={imageFile.objectUrl}
        width={imageFile.width}
        height={imageFile.height}
        sizeBytes={imageFile.sizeBytes}
      />
      {convertResult && (
        <ImageCard
          label="変換後"
          src={convertResult.objectUrl}
          width={convertResult.width}
          height={convertResult.height}
          sizeBytes={convertResult.sizeBytes}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: src/components/DownloadButton.tsx を作成する**

```typescript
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
      className="w-full py-3 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-colors"
    >
      ダウンロード
    </button>
  )
}
```

- [ ] **Step 3: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/components/PreviewPanel.tsx src/components/DownloadButton.tsx
git commit -m "feat: PreviewPanelとDownloadButtonコンポーネントを追加"
```

---

## Task 12: App.tsx の組み立て（全体統合）

**Files:**
- Modify: `src/App.tsx`（Task 1 で作成した仮ファイルを本実装に置き換え）

- [ ] **Step 1: src/App.tsx を本実装に書き換える**

```typescript
import { useState, useCallback } from 'react'
import type { ImageFile, ConvertOptions, ConvertResult, ConvertStatus } from './types'
import { useImageProcessor } from './hooks/useImageProcessor'
import { DropZone } from './components/DropZone'
import { PresetSelector } from './components/PresetSelector'
import { ConvertOptionsPanel } from './components/ConvertOptions'
import { PreviewPanel } from './components/PreviewPanel'
import { DownloadButton } from './components/DownloadButton'

const DEFAULT_OPTIONS: ConvertOptions = {
  preset: null,
  customWidth: null,
  customHeight: null,
  outputFormat: 'image/jpeg',
  quality: 0.9,
  maxSizeMb: null,
}

export default function App() {
  const [imageFile, setImageFile] = useState<ImageFile | null>(null)
  const [convertOptions, setConvertOptions] = useState<ConvertOptions>(DEFAULT_OPTIONS)
  const [convertResult, setConvertResult] = useState<ConvertResult | null>(null)
  const [convertStatus, setConvertStatus] = useState<ConvertStatus>('idle')
  const [convertError, setConvertError] = useState<string | null>(null)

  const { convertImage } = useImageProcessor(setConvertStatus)

  const handleImageLoaded = useCallback((newImageFile: ImageFile) => {
    // 以前の変換結果のObject URLを解放する
    if (convertResult) URL.revokeObjectURL(convertResult.objectUrl)
    setImageFile(newImageFile)
    setConvertResult(null)
    setConvertStatus('idle')
    setConvertError(null)
  }, [convertResult])

  const handleConvert = async () => {
    if (!imageFile) return
    setConvertError(null)
    // 以前の変換結果のObject URLを解放する
    if (convertResult) URL.revokeObjectURL(convertResult.objectUrl)
    try {
      const result = await convertImage(imageFile, convertOptions)
      setConvertResult(result)
    } catch (e) {
      setConvertError(e instanceof Error ? e.message : '変換に失敗しました。別の画像をお試しください。')
    }
  }

  const canConvert =
    imageFile !== null &&
    convertStatus !== 'processing' &&
    (convertOptions.preset !== null ||
      (convertOptions.customWidth !== null && convertOptions.customHeight !== null))

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-3xl mx-auto py-10 px-4 space-y-6">
        {/* ヘッダー */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">SNS画像変換ツール</h1>
          <p className="text-sm text-gray-500 mt-1">
            あなたの画像はサーバーに送られません。すべての処理はブラウザ内で完結します。
          </p>
        </div>

        {/* DropZone */}
        <DropZone onImageLoaded={handleImageLoaded} />

        {/* プリセット選択（画像が読み込まれた後に表示） */}
        {imageFile && (
          <>
            <PresetSelector options={convertOptions} onOptionsChange={setConvertOptions} />
            <ConvertOptionsPanel options={convertOptions} onOptionsChange={setConvertOptions} />

            {/* 変換ボタン */}
            <button
              type="button"
              onClick={handleConvert}
              disabled={!canConvert}
              className="w-full py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {convertStatus === 'processing' ? '変換中…' : '変換する'}
            </button>

            {/* エラー表示 */}
            {convertError && (
              <p role="alert" className="text-sm text-red-500">
                {convertError}
              </p>
            )}

            {/* プレビュー */}
            <PreviewPanel imageFile={imageFile} convertResult={convertResult} />

            {/* ダウンロード */}
            <DownloadButton convertResult={convertResult} />
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 開発サーバーを起動して動作確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm run dev
```

以下を手動確認する:
- ページが表示され、DropZoneが見えること
- JPEG画像をドロップして読み込めること
- プリセットカードが9種表示されること
- プリセットを選んで「変換する」を押すと変換・プレビューが表示されること
- ダウンロードボタンが表示されてクリックでDLできること

- [ ] **Step 3: コミットする**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add src/App.tsx
git commit -m "feat: App.tsxを本実装に統合"
```

---

## Task 13: 手動テスト・最終確認

**Files:** なし（確認作業のみ）

- [ ] **Step 1: 全テストを実行して通ることを確認する**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool && npm test
```

期待される出力: `全テストPASS`

- [ ] **Step 2: JPEG・PNG・WebP 各形式で変換・ダウンロードを確認する**

開発サーバーを起動し、以下を順番に確認する:
1. JPEG画像 → X投稿（横長）プリセット → JPEG出力 → ダウンロード成功
2. PNG画像 → Instagramフィード（正方形）プリセット → PNG出力 → ダウンロード成功
3. WebP画像 → noteサムネイルプリセット → WebP出力 → ダウンロード成功

- [ ] **Step 3: カスタムサイズ入力で変換を確認する**

「カスタムサイズを使う」チェックをONにし、幅800・高さ600を入力して変換・ダウンロードが成功することを確認する

- [ ] **Step 4: PNG + サイズ上限指定時の警告を確認する**

詳細設定を開き、出力形式をPNGに変更してサイズ上限欄に警告が表示されること、および入力が無効化されることを確認する

- [ ] **Step 5: ダウンロードファイル名の形式を確認する**

ダウンロードされたファイルが `converted_YYYYMMDD_HHMMSS.jpg` 形式になっていることを確認する

- [ ] **Step 6: 非対応形式のドロップでエラーが表示されることを確認する**

`.gif` ファイルをドロップして「JPEG・PNG・WebPのみ対応しています」のエラーが表示されることを確認する

- [ ] **Step 7: 最終コミット**

```bash
cd /mnt/storage/projects/image_resizing_and_conversion_tool
git add -A
git commit -m "chore: 手動テスト完了・v1実装完成"
```
