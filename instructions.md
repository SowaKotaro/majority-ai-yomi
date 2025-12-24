# 設計指示書：TOON Reading Ensemble Editor

## 1. プロジェクト概要
複数のAIモデル（Gemini, Claude, ChatGPT, Perplexity）の出力を比較し、多数決によって最も精度の高い単語の読み（TOON形式）を抽出するWebアプリケーション。

### ⚠️ 重要事項
* **開発環境での使用限定:** 本ツールはローカルPC上での開発、または信頼できる内部ネットワーク環境でのみの使用を想定する。
* **認証・DB不要:** データの永続化は行わず、ブラウザのメモリ（React State）上でのみ処理を行う完結型のツールとする。

---

## 2. UIコンポーネント構成

### ステップ1：入力セクション
* **Textarea:** 自由な単語リスト入力。
* **Generate Button:** 入力内容をTOON形式のプロンプトへ変換。
* **Copy Button:** 生成されたプロンプトをクリップボードへ保存。

### ステップ2：AI回答ペーストセクション
* **Grid Layout (2x2):** 各モデル（Gemini, Claude, ChatGPT, Perplexity）専用のペーストエリア。
* **Status Badge:** TOON形式として正しくパースできたかを表示（OK/NG）。

### ステップ3：集計・出力セクション
* **Majority Vote Table:** 単語ごとに各モデルの回答を並べ、多数決結果を表示。
* **Final Export Area:** 決定された読みを含む最終的なTOONテキストを表示。

---

## 3. 主要ロジック

### A. プロンプト生成ロジック
入力されたテキストを改行で分割し、以下のテンプレートに流し込む。
```typescript
const generatePrompt = (words: string[]) => {
  const list = words.map((w, i) => `    ${i + 1}, ${w}, ?`).join('\n');
  return `あなたにはこれから${words.length}件の単語の読みを答えてもらいます...
\`\`\`TOON
words[${words.length}]{id, word, reading}:
${list}
\`\`\`
...`;
};
```

### B. TOONパーサー
AIからの出力を正規表現でパースし、`{ id, word, reading }` の形式に変換する。
* **Regex:** `/^\s*(\d+),\s*([^,]+),\s*([^,\s]+)\s*$/gm`

### C. 多数決アルゴリズム
1.  各単語のIDごとに、4つのモデルの `reading` を収集。
2.  出現頻度をカウントし、最大値のものを `finalReading` とする。
3.  **同率（2:2や1:1:1:1）の場合:** デフォルトで「要確認」または特定のモデル（例: Perplexity）を優先するフラグを立てる。

---

## 4. 技術スタック（推奨）
* **Framework:** Next.js (App Router) または Vite + React
* **Styling:** Tailwind CSS (高速なUI構築のため)
* **Icons:** Lucide React (コピーアイコンなど)
* **State Management:** React `useState` / `useMemo`

---

## 5. ワークフロー詳細
1.  **Input:** ユーザーが「孑孑, 檸檬...」と入力。
2.  **Copy:** アプリが生成したTOONプロンプトをコピー。
3.  **Chat:** 各AIのWeb UIに貼り付け、返ってきたTOONコードを各モデル用フィールドにペースト。
4.  **Analyze:** アプリが全フィールドの入力を検知し、即座に比較テーブルを生成。
5.  **Result:** 最終的な決定版TOONをコピーして終了。
