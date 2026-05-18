# repo-structure.md

生成日：2026-05-18

---

## プロジェクト全体のディレクトリ構成

```
image_resizing_and_conversion_tool/
├── docs/
│   ├── idea/
│   │   └── initial-requirements.md   # 初期要件メモ（編集不要）
│   └── steering/
│       ├── repo-structure.md         # 本ファイル：ディレクトリ構成・ファイル責務
│       ├── glossary.md               # 用語・命名規則の定義
│       └── dev-guidelines.md         # コーディングルール・禁止事項
├── src/
│   ├── main.tsx                      # Reactエントリーポイント
│   ├── App.tsx                       # ルートコンポーネント・レイアウト
│   ├── components/
│   │   ├── DropZone.tsx              # ドラッグ&ドロップ受付エリア
│   │   ├── PresetSelector.tsx        # SNSプリセット選択UI
│   │   ├── CustomSizeInput.tsx       # カスタムサイズ入力フォーム
│   │   ├── ConvertOptions.tsx        # 変換オプション（形式・圧縮）
│   │   ├── PreviewPanel.tsx          # 変換前後プレビュー比較
│   │   └── DownloadButton.tsx        # ダウンロードボタン
│   ├── hooks/
│   │   ├── useImageProcessor.ts      # 画像変換処理ロジック（Canvas API）
│   │   └── useDropHandler.ts         # ファイルドロップ・選択イベント処理
│   ├── lib/
│   │   ├── presets.ts                # SNSプリセット定義（サイズ・アスペクト比）
│   │   ├── canvasUtils.ts            # Canvas APIラッパー（リサイズ・クロップ・圧縮）
│   │   └── formatConverter.ts        # 画像形式変換（JPEG/PNG/WebP）
│   ├── types/
│   │   └── index.ts                  # 共通型定義（ImageFile・PresetConfig等）
│   └── styles/
│       └── index.css                 # Tailwind CSSインポート
├── public/
│   └── favicon.ico
├── index.html                        # Viteエントリーhtml
├── vite.config.ts                    # Vite設定
├── tailwind.config.ts                # Tailwind設定
├── tsconfig.json                     # TypeScript設定
└── package.json
```

---

## 各ファイルの責務

### `src/App.tsx`
- アプリ全体のレイアウトを管理する
- 各コンポーネントへのstateの受け渡しを行う（propsバケツリレーまたはuseContext）
- 「あなたの画像はサーバーに送られません」の告知テキストを含む

### `src/components/DropZone.tsx`
- ファイルのドラッグ&ドロップ受付エリアを表示する
- 「ファイルを選ぶ」ボタンも内包する
- 対応形式（JPEG・PNG・WebP）以外は受け付けずエラー表示する

### `src/components/PresetSelector.tsx`
- SNSプリセット一覧をカード形式で表示・選択させる
- 選択中のプリセットをハイライトする
- プリセットの詳細（px・アスペクト比）をツールチップまたはラベルで表示する

### `src/components/CustomSizeInput.tsx`
- 任意の幅・高さ（px）を入力できるフォームを提供する
- プリセット選択とは排他制御する（どちらか一方のみ有効）

### `src/components/ConvertOptions.tsx`
- 出力形式（JPEG・PNG・WebP）の選択UIを提供する
- ファイルサイズ上限（MB指定）の入力フォームを提供する
- JPEG品質（0〜100）のスライダーを提供する

### `src/components/PreviewPanel.tsx`
- 変換前・変換後の画像を横並びで表示する
- 各画像の幅・高さ（px）とファイルサイズ（KB/MB）を表示する

### `src/components/DownloadButton.tsx`
- 変換後の画像をダウンロードするボタンを提供する
- 変換が完了するまで非活性（disabled）にする

### `src/hooks/useImageProcessor.ts`
- `canvasUtils.ts` と `formatConverter.ts` を呼び出して変換パイプラインを組み立てる
- 変換状態（idle / processing / done / error）を管理する

### `src/hooks/useDropHandler.ts`
- dragenter・dragleave・dragover・dropイベントを処理する
- `<input type="file">` からのファイル選択も同様に処理する
- ファイル種別バリデーションを行う

### `src/lib/presets.ts`
- SNSプリセットの定義をオブジェクト配列として保持する
- 各プリセットは `id・name・width・height・aspectRatio・description` を持つ

### `src/lib/canvasUtils.ts`
- Canvas APIを使ったリサイズ・センタークロップ処理を提供する
- クロップ方式：**中央基準のトリミング（センタークロップ）**
- 品質指定でのJPEGエンコード・Blobへの変換を担う

### `src/lib/formatConverter.ts`
- JPEG・PNG・WebP間の形式変換ロジックを提供する
- `canvas.toBlob()` の `type` パラメータで形式を切り替える

### `src/types/index.ts`
- `ImageFile`・`PresetConfig`・`ConvertOptions`・`ConvertResult` などの共通型を定義する
