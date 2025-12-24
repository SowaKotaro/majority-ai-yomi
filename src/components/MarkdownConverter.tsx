import { useState } from 'react';
import { Copy, Check, ArrowRight, List } from 'lucide-react';
import { copyToClipboard } from '../utils';

/**
 * Markdownの番号付きリストから単語のみを抽出
 */
const extractWordsFromMarkdown = (text: string): string[] => {
  const lines = text.split('\n');
  const words: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // 番号付きリスト: "1. 単語" or "1) 単語" or "1 単語"
    const numberedMatch = trimmed.match(/^\d+[\.\)]\s*(.+)$/);
    if (numberedMatch) {
      words.push(numberedMatch[1].trim());
      continue;
    }

    // 箇条書き: "- 単語" or "* 単語" or "• 単語"
    const bulletMatch = trimmed.match(/^[-\*•]\s*(.+)$/);
    if (bulletMatch) {
      words.push(bulletMatch[1].trim());
      continue;
    }

    // それ以外はそのまま追加
    words.push(trimmed);
  }

  return words;
};

export const MarkdownConverter = () => {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);

  const extractedWords = extractWordsFromMarkdown(input);
  const output = extractedWords.join('\n');

  const handleCopy = async () => {
    if (output) {
      const success = await copyToClipboard(output);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
          <List size={16} className="text-indigo-600" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Markdown → 単語リスト変換
          </h2>
          <p className="text-xs text-gray-500">
            番号付きリストや箇条書きから単語のみを抽出
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 入力 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            入力（Markdownリスト）
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`1. 孑孑\n2. 檸檬\n3. 不如帰\n4. 鯯`}
            className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-mono text-sm"
          />
          <p className="text-xs text-gray-500">
            対応形式: 1. / 1) / - / * / •
          </p>
        </div>

        {/* 出力 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-700">
              出力（単語のみ）
            </label>
            <button
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copied ? (
                <>
                  <Check size={14} />
                  コピー完了
                </>
              ) : (
                <>
                  <Copy size={14} />
                  コピー
                </>
              )}
            </button>
          </div>
          <textarea
            value={output}
            readOnly
            placeholder="変換結果がここに表示されます"
            className="w-full h-64 px-4 py-3 border border-gray-200 rounded-lg bg-gray-50 resize-none font-mono text-sm"
          />
          {extractedWords.length > 0 && (
            <p className="text-xs text-gray-500">
              {extractedWords.length}件の単語を抽出
            </p>
          )}
        </div>
      </div>

      {/* 変換イメージ */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex-1">
            <p className="font-medium text-gray-600 mb-1">入力例</p>
            <code className="text-xs bg-white px-2 py-1 rounded border">
              1. 孑孑
            </code>
          </div>
          <ArrowRight size={20} className="text-gray-400" />
          <div className="flex-1">
            <p className="font-medium text-gray-600 mb-1">出力例</p>
            <code className="text-xs bg-white px-2 py-1 rounded border">
              孑孑
            </code>
          </div>
        </div>
      </div>
    </div>
  );
};
