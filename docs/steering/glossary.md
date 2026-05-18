# glossary.md

生成日：2026-05-18

---

## 概要

本ファイルは変数名・関数名・UI上の表示テキスト・型名などの命名を統一するための定義集です。
AIも開発者も、ここに記載のある名称を優先して使用してください。

---

## 型定義（TypeScript）

| 型名 | 説明 |
|---|---|
| `ImageFile` | ユーザーがドロップ・選択した入力画像ファイルの情報を保持する型 |
| `PresetConfig` | SNSプリセット1件の設定情報を表す型 |
| `ConvertOptions` | ユーザーが指定した変換オプション（形式・品質・サイズ上限）を表す型 |
| `ConvertResult` | 変換処理の出力結果（Blob・幅・高さ・ファイルサイズ）を表す型 |
| `ConvertStatus` | 変換状態を表すユニオン型: `"idle" \| "processing" \| "done" \| "error"` |
| `OutputFormat` | 出力形式を表すユニオン型: `"image/jpeg" \| "image/png" \| "image/webp"` |

---

## `PresetConfig` のフィールド定義

| フィールド名 | 型 | 説明 |
|---|---|---|
| `id` | `string` | プリセットの一意識別子（例: `"x-landscape"`） |
| `name` | `string` | UI上の表示名（例: `"X 投稿（横長）"`） |
| `width` | `number` | 出力幅（px） |
| `height` | `number` | 出力高さ（px） |
| `aspectRatio` | `string` | アスペクト比の表示文字列（例: `"16:9"`） |
| `description` | `string` | 補足説明（例: `"推奨: 1200×675px"`） |

---

## `ImageFile` のフィールド定義

| フィールド名 | 型 | 説明 |
|---|---|---|
| `file` | `File` | 元のFileオブジェクト |
| `objectUrl` | `string` | プレビュー表示用のObject URL |
| `width` | `number` | 元画像の幅（px） |
| `height` | `number` | 元画像の高さ（px） |
| `sizeBytes` | `number` | 元ファイルのバイトサイズ |

---

## `ConvertOptions` のフィールド定義

| フィールド名 | 型 | 説明 |
|---|---|---|
| `preset` | `PresetConfig \| null` | 選択中のSNSプリセット（nullのときはカスタムサイズ） |
| `customWidth` | `number \| null` | カスタム幅（px） |
| `customHeight` | `number \| null` | カスタム高さ（px） |
| `outputFormat` | `OutputFormat` | 出力形式 |
| `quality` | `number` | JPEG/WebP品質（0.0〜1.0） |
| `maxSizeMb` | `number \| null` | ファイルサイズ上限（MB）。nullは制限なし |

---

## `ConvertResult` のフィールド定義

| フィールド名 | 型 | 説明 |
|---|---|---|
| `blob` | `Blob` | 変換後の画像データ |
| `objectUrl` | `string` | プレビュー表示用のObject URL |
| `width` | `number` | 変換後の幅（px） |
| `height` | `number` | 変換後の高さ（px） |
| `sizeBytes` | `number` | 変換後のファイルサイズ（バイト） |
| `format` | `OutputFormat` | 実際に使用した出力形式 |

---

## 関数名の定義

| 関数名 | 場所 | 説明 |
|---|---|---|
| `centerCrop` | `canvasUtils.ts` | 指定サイズで中央基準トリミングを行う |
| `resizeToFit` | `canvasUtils.ts` | アスペクト比を維持しつつ指定サイズ内に縮小する（カスタムサイズ用） |
| `encodeToBlob` | `canvasUtils.ts` | Canvasの内容を指定形式・品質でBlobに変換する |
| `compressToLimit` | `canvasUtils.ts` | ファイルサイズ上限以下になるまで品質を下げながら再エンコードする |
| `convertImage` | `useImageProcessor.ts` | 変換パイプライン全体を実行するメインフック関数 |
| `handleDrop` | `useDropHandler.ts` | dropイベントからFileを取り出してバリデーションする |
| `handleFileSelect` | `useDropHandler.ts` | `<input type="file">` のchangeイベントを処理する |
| `loadImageFile` | `useDropHandler.ts` | FileをImageFileオブジェクトに変換する（幅・高さ取得含む） |
| `formatFileSize` | （ユーティリティ） | バイト数を「1.2 MB」「340 KB」などの表示文字列に変換する |
| `getOutputExtension` | `formatConverter.ts` | OutputFormatから拡張子文字列（`"jpg"` 等）を返す |

---

## SNSプリセットID一覧

| id | 表示名 |
|---|---|
| `x-landscape` | X 投稿（横長） |
| `x-square` | X 投稿（正方形） |
| `x-icon` | X アイコン |
| `instagram-portrait` | Instagram フィード（縦長） |
| `instagram-square` | Instagram フィード（正方形） |
| `instagram-icon` | Instagram アイコン |
| `note-thumbnail` | note サムネイル |
| `youtube-thumbnail` | YouTube サムネイル |
| `line-timeline` | LINE タイムライン |

---

## UI上の表示テキスト（日本語固定）

| キー | テキスト |
|---|---|
| `dropzone.hint` | 「ここに画像をドラッグ＆ドロップ」 |
| `dropzone.or` | 「または」 |
| `dropzone.button` | 「ファイルを選ぶ」 |
| `dropzone.accept` | 「対応形式：JPEG・PNG・WebP」 |
| `privacy.notice` | 「あなたの画像はサーバーに送られません。すべての処理はブラウザ内で完結します。」 |
| `preset.label` | 「SNSプリセット」 |
| `customSize.label` | 「カスタムサイズ」 |
| `customSize.width` | 「幅（px）」 |
| `customSize.height` | 「高さ（px）」 |
| `format.label` | 「出力形式」 |
| `quality.label` | 「品質（JPEG/WebP）」 |
| `maxSize.label` | 「ファイルサイズ上限（MB）」 |
| `convert.button` | 「変換する」 |
| `download.button` | 「ダウンロード」 |
| `preview.before` | 「変換前」 |
| `preview.after` | 「変換後」 |
| `status.processing` | 「変換中…」 |
| `status.error` | 「変換に失敗しました。別の画像をお試しください。」 |
