# SNS画像変換ツール 設計ドキュメント

作成日：2026-05-18

---

## 概要

ブラウザ完結・登録不要のSNS向け画像変換Webツール。
画像をドラッグ&ドロップし、SNSプリセットを選ぶだけで最適サイズに変換・ダウンロードできる。
すべての処理はクライアントサイドのCanvas APIで行い、サーバーへの送信は一切行わない。

---

## セクション1：アーキテクチャ・技術スタック

### 技術スタック

| 項目 | 採用技術 |
|---|---|
| フレームワーク | React 19 + Vite |
| 言語 | TypeScript（strictモード）|
| スタイリング | Tailwind CSS v3 |
| 画像処理 | Canvas API（外部ライブラリなし）|
| 状態管理 | App.tsx の useState のみ（外部ライブラリなし）|
| テスト | Vitest（主要ロジックのみ）|

### セットアップ作業

1. `.jsx` → `.tsx` へリネーム
2. TypeScript・Tailwind CSS v3 を追加インストール
3. `tsconfig.json`・`tailwind.config.ts` を設定
4. `src/index.css` に Tailwind ディレクティブを追加

### 全体の状態構造（App.tsx が保持）

```typescript
const [imageFile, setImageFile] = useState<ImageFile | null>(null);
const [convertOptions, setConvertOptions] = useState<ConvertOptions>(defaultOptions);
const [convertResult, setConvertResult] = useState<ConvertResult | null>(null);
const [convertStatus, setConvertStatus] = useState<ConvertStatus>("idle");
```

---

## セクション2：コンポーネントとデータフロー

### 画面レイアウト（上から順）

```
┌─────────────────────────────────────┐
│  タイトル + プライバシー告知         │
├─────────────────────────────────────┤
│  DropZone（画像ドロップ・選択）      │
├─────────────────────────────────────┤
│  PresetSelector（9種カードグリッド） │
│  └─「カスタムサイズを使う」トグル   │
│    └─ CustomSizeInput（トグルON時）  │
├─────────────────────────────────────┤
│  ConvertOptions（詳細設定・折りたたみ）│
│  └─ 出力形式 / JPEG品質 / サイズ上限 │
├─────────────────────────────────────┤
│  「変換する」ボタン                  │
├─────────────────────────────────────┤
│  PreviewPanel（変換前後の比較表示）  │
│  └─「ダウンロード」ボタン           │
└─────────────────────────────────────┘
```

### アーキテクチャ方針

- **フラットなpropsバケツリレー**（App.tsx が全ステートを保持）
- v1規模（コンポーネント6個・ステート4つ）では最もシンプルで見通しが良い
- Web Worker対応はv2以降（10MB/5秒要件を満たせない場合のみ）

### データフロー

```
ユーザー操作
    │
    ▼
useDropHandler.ts
    │ ImageFile を生成
    ▼
App.tsx (imageFile state)
    │ props で渡す
    ▼
「変換する」ボタン押下
    │
    ▼
useImageProcessor.ts
    ├─ canvasUtils.ts → centerCrop / resizeToFit
    ├─ formatConverter.ts → 形式変換
    └─ compressToLimit → サイズ上限調整
    │ ConvertResult を返す
    ▼
App.tsx (convertResult state)
    │ props で渡す
    ▼
PreviewPanel → DownloadButton
```

### プリセット変換のトリミング方式

- **プリセット選択時**：`centerCrop`（センタークロップ）を使用。元画像のアスペクト比がプリセットと異なる場合、中央を基準にトリミングして指定サイズに合わせる
- **カスタムサイズ入力時**：`resizeToFit`（アスペクト比維持・余白あり）を使用。v1ではセンタークロップは使わない

### ダウンロードファイル名

`converted_YYYYMMDD_HHMMSS.拡張子`（例：`converted_20260518_120000.jpg`）

---

## セクション3：エラーハンドリング

### エラーの種類と対応

| エラー種別 | 発生タイミング | UIの表示 |
|---|---|---|
| 非対応形式のファイル | ドロップ・選択時 | 「JPEG・PNG・WebPのみ対応しています」と赤字表示 |
| ファイルサイズ超過（10MB超） | ドロップ・選択時 | 「ファイルサイズが大きすぎます（上限10MB）」と赤字表示 |
| プリセット・サイズ未選択で変換 | 変換ボタン押下時 | 「SNSプリセットまたはカスタムサイズを選択してください」を表示 |
| Canvas処理失敗 | 変換処理中 | `convertStatus = "error"` に遷移し「変換に失敗しました。別の画像をお試しください。」を表示 |
| サイズ上限を達成できない | 変換処理中 | 「指定のサイズまで圧縮できませんでした。上限値を大きくするか、PNG以外の形式をお試しください。」を表示 |
| PNG形式でサイズ上限指定 | ConvertOptions操作時 | 「PNGは可逆圧縮のためサイズ上限の指定ができません。JPEG または WebP に変更してください。」をインラインで案内 |

### エラーからの回復方針

- すべてのエラーはUIに日本語メッセージで表示し、ユーザーが自力で解決できるよう案内する
- エラー後も画面はリセットせず、ユーザーが設定を変更してすぐ再試行できる状態を維持する
- 変換エラー時のみ `convertStatus = "error"` に遷移し、新しい画像をドロップすると `"idle"` に戻る

---

## セクション4：テスト方針

### テストフレームワーク

**Vitest**（Viteと親和性が高く、追加設定が最小）

### テスト対象と優先順位

| 優先度 | ファイル | テスト内容 |
|---|---|---|
| 高 | `canvasUtils.ts` | `centerCrop`・`resizeToFit`・`compressToLimit` の出力サイズ・Blob生成 |
| 高 | `presets.ts` | 全9プリセットが正しいid・width・heightを持つこと |
| 中 | `formatConverter.ts` | `getOutputExtension` が各形式で正しい拡張子を返すこと |
| 低 | コンポーネント | v1スコープ外（手動テストで代替）|

### 手動テスト必須項目

1. JPEG・PNG・WebP の各形式でドロップ → 変換 → ダウンロードが成功すること
2. 全9プリセットで変換結果が正しいサイズになること
3. カスタムサイズ入力で変換できること
4. サイズ上限指定で圧縮が機能すること
5. PNG + サイズ上限指定時に警告が表示されること
6. 10MB の画像が5秒以内に変換・表示されること
7. ダウンロードファイル名が `converted_YYYYMMDD_HHMMSS.拡張子` 形式になること
8. Object URL が適切に解放されること（メモリリークなし）

---

## 決定事項まとめ

| 項目 | 決定内容 |
|---|---|
| 言語 | TypeScript（strictモード）|
| Tailwind | v3（tailwind.config.ts 方式）|
| プリセット選択UI | カードグリッド（9種一覧表示）|
| プリセット↔カスタムの切り替え | プリセット下の「カスタムサイズを使う」トグル |
| トリミング方式 | センタークロップ（中央基準）|
| ダウンロードファイル名 | `converted_YYYYMMDD_HHMMSS.拡張子` |
| 圧縮オプションUI | 「詳細設定」として折りたたみ |
| 状態管理 | App.tsx の useState のみ |
