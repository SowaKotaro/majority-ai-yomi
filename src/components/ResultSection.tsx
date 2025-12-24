import { useState, useMemo, useEffect } from 'react';
import { Copy, Check, AlertTriangle, Trophy, ChevronDown } from 'lucide-react';
import type { ModelName, VoteResult } from '../types';
import { copyToClipboard } from '../utils';

// 読みごとの色を生成するための色パレット（シャープなデザイン用）
const colorPalette = [
  { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-400', accent: 'border-l-emerald-500' },
  { bg: 'bg-sky-50', text: 'text-sky-700', border: 'border-sky-400', accent: 'border-l-sky-500' },
  { bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-400', accent: 'border-l-violet-500' },
  { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-400', accent: 'border-l-amber-500' },
  { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-400', accent: 'border-l-rose-500' },
];

// 読みに対する色マップを生成
const getReadingColorMap = (readings: Record<ModelName, string | null>) => {
  const uniqueReadings = [...new Set(Object.values(readings).filter(Boolean))];
  const colorMap: Record<string, typeof colorPalette[0]> = {};
  uniqueReadings.forEach((reading, index) => {
    if (reading) {
      colorMap[reading] = colorPalette[index % colorPalette.length];
    }
  });
  return colorMap;
};

interface ResultSectionProps {
  results: VoteResult[];
  onOverrideChange?: (overrides: Record<number, string>) => void;
}

export const ResultSection = ({ results, onOverrideChange }: ResultSectionProps) => {
  const [copied, setCopied] = useState(false);
  const [overrides, setOverrides] = useState<Record<number, string>>({});
  const models: ModelName[] = ['Gemini', 'Claude', 'ChatGPT', 'Perplexity'];

  // overridesが変更されたら親に通知
  useEffect(() => {
    onOverrideChange?.(overrides);
  }, [overrides, onOverrideChange]);

  // オーバーライドを適用した結果
  const finalResults = useMemo(() => {
    return results.map((r) => ({
      ...r,
      finalReading: overrides[r.id] ?? r.finalReading,
    }));
  }, [results, overrides]);

  // 最終TOON生成
  const finalToon = useMemo(() => {
    const list = finalResults
      .map((r) => `    ${r.id}, ${r.word}, ${r.finalReading}`)
      .join('\n');
    return `\`\`\`\`TOON
words[${finalResults.length}]{id, word, reading}:
${list}
\`\`\`\``;
  }, [finalResults]);

  const handleCopy = async () => {
    const success = await copyToClipboard(finalToon);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOverride = (id: number, reading: string) => {
    setOverrides((prev) => ({ ...prev, [id]: reading }));
  };

  const reviewCount = results.filter((r) => r.needsReview).length;

  if (results.length === 0) {
    return (
      <div className="bg-white shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-green-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">3</span>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">集計結果</h2>
        </div>
        <div className="text-center py-12 text-gray-500 border-t border-gray-100">
          <Trophy size={48} className="mx-auto mb-4 opacity-30" />
          <p>
            2つ以上のモデルから有効な回答が揃うと、多数決結果が表示されます
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-sm border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-green-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">3</span>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">集計結果</h2>
        </div>
        {reviewCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border-l-4 border-l-amber-500 text-amber-700 text-sm">
            <AlertTriangle size={16} />
            <span>{reviewCount}件が要確認</span>
          </div>
        )}
      </div>

      {/* 多数決テーブル */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-gray-700 w-12">
                ID
              </th>
              <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-gray-700 w-24">
                単語
              </th>
              {models.map((model) => (
                <th
                  key={model}
                  className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-gray-700 w-40"
                >
                  {model}
                </th>
              ))}
              <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider border-r border-gray-700">
                得票
              </th>
              <th className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider bg-green-700 whitespace-nowrap">
                決定
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {results.map((result, index) => {
              const colorMap = getReadingColorMap(result.readings);
              const currentFinal = overrides[result.id] ?? result.finalReading;
              const uniqueReadings = [...new Set(
                Object.values(result.readings).filter((r): r is string => r !== null)
              )];
              const isEven = index % 2 === 0;

              return (
                <tr
                  key={result.id}
                  className={`
                    ${result.needsReview ? 'bg-amber-50 border-l-4 border-l-amber-400' : ''}
                    ${!result.needsReview && isEven ? 'bg-white' : ''}
                    ${!result.needsReview && !isEven ? 'bg-gray-50' : ''}
                    hover:bg-gray-100 transition-colors
                  `}
                >
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs border-r border-gray-100">
                    {String(result.id).padStart(2, '0')}
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 border-r border-gray-100">
                    {result.word}
                  </td>
                  {models.map((model) => {
                    const reading = result.readings[model];
                    const color = reading ? colorMap[reading] : null;
                    const voteCount = reading ? result.votes[reading] : 0;

                    return (
                      <td key={model} className="px-4 py-3 border-r border-gray-100">
                        {reading ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2 py-1 font-mono text-xs border-l-4 ${color?.bg} ${color?.text} ${color?.accent}`}
                          >
                            <span className="font-medium">{reading}</span>
                            <span className="text-[10px] opacity-60 font-normal">({voteCount})</span>
                          </span>
                        ) : (
                          <span className="text-gray-300">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-4 py-3 border-r border-gray-100">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(result.votes)
                        .sort((a, b) => b[1] - a[1])
                        .map(([reading, count]) => {
                          const color = colorMap[reading];
                          const isTop = count === Math.max(...Object.values(result.votes));
                          return (
                            <span
                              key={reading}
                              className={`inline-flex items-center px-2 py-0.5 text-xs font-mono ${color?.bg} ${color?.text} ${isTop ? 'font-bold' : 'font-normal'}`}
                            >
                              {count}票
                            </span>
                          );
                        })}
                    </div>
                  </td>
                  <td className="px-4 py-3 bg-green-50">
                    {result.needsReview ? (
                      <div className="relative inline-block">
                        <select
                          value={currentFinal}
                          onChange={(e) => handleOverride(result.id, e.target.value)}
                          className="appearance-none bg-amber-100 border border-amber-400 px-3 py-1.5 pr-8 font-mono text-sm font-semibold text-amber-800 cursor-pointer hover:bg-amber-200 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1"
                        >
                          {uniqueReadings.map((reading) => (
                            <option key={reading} value={reading}>
                              {reading}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={14}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none"
                        />
                      </div>
                    ) : (
                      <span className="inline-block px-3 py-1 bg-green-600 text-white font-mono text-sm font-semibold">
                        {currentFinal}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 凡例 */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
        <span className="font-medium">ヒント:</span> 同じ色は同じ読みを示します。黄色の行は要確認項目です。
      </div>

      {/* 最終出力 */}
      <div className="p-6 border-t border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
            最終TOON出力
          </label>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 text-white hover:bg-gray-900 transition-colors text-sm font-medium"
          >
            {copied ? (
              <>
                <Check size={16} />
                コピー完了
              </>
            ) : (
              <>
                <Copy size={16} />
                結果をコピー
              </>
            )}
          </button>
        </div>
        <pre className="w-full p-4 bg-gray-900 text-green-400 text-sm font-mono whitespace-pre-wrap overflow-auto max-h-60 border-l-4 border-l-green-500">
          {finalToon}
        </pre>
      </div>
    </div>
  );
};
