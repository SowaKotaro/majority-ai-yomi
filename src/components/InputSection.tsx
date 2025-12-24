import { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';
import { copyToClipboard } from '../utils';

interface InputSectionProps {
  inputText: string;
  onInputChange: (text: string) => void;
  prompt: string;
  wordCount: number;
}

export const InputSection = ({
  inputText,
  onInputChange,
  prompt,
  wordCount,
}: InputSectionProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (prompt) {
      const success = await copyToClipboard(prompt);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
          <span className="text-blue-600 font-bold text-sm">1</span>
        </div>
        <h2 className="text-lg font-semibold text-gray-800">単語リスト入力</h2>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            読みを調べたい単語を入力（改行または,区切り）
          </label>
          <textarea
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="孑孑&#10;檸檬&#10;嫋やか&#10;..."
            className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-mono text-sm"
          />
          {wordCount > 0 && (
            <p className="mt-2 text-sm text-gray-500">
              {wordCount}件の単語を検出
            </p>
          )}
        </div>

        {prompt && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700">
                生成されたプロンプト
              </label>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                {copied ? (
                  <>
                    <Check size={16} />
                    コピー完了
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    プロンプトをコピー
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <pre className="w-full p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono whitespace-pre-wrap overflow-auto max-h-60">
                {prompt}
              </pre>
              <div className="absolute top-2 right-2">
                <Sparkles size={16} className="text-yellow-500" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
