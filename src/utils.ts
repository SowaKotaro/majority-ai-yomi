import type { ToonEntry, ModelName, ModelResponse, VoteResult } from './types';

/**
 * 入力された単語リストからTOON形式のプロンプトを生成
 */
export const generatePrompt = (words: string[]): string => {
  const list = words.map((w, i) => `    ${i + 1}, ${w}, ?`).join('\n');
  return `あなたにはこれから${words.length}件の単語の読みを答えてもらいます。
webなどを活用してできるだけ正確に与えられた単語の読み方を答えてください。
以下のTOON形式のデータのreadingの項目を**すべてカタカナ**で埋めてください。
記号や絵文字などすべて排除してください。空白も不要です。
読み方が分からない場合は"?"のままにしてください。
\`\`\`TOON
words[${words.length}]{id, word, reading}:
${list}
\`\`\`
出力は「words[${words.length}]{id, word, reading}:」から始まるTOON形式で、最初と最後に\`\`\`\`（バッククォート4つ）で挟んでください。`;
};

/**
 * 入力テキストを単語リストに変換
 */
export const parseInputWords = (text: string): string[] => {
  return text
    .split(/[\n,、]/)
    .map((w) => w.trim())
    .filter((w) => w.length > 0);
};

/**
 * TOON形式の出力をパースしてエントリ配列に変換
 */
export const parseToonOutput = (text: string): ToonEntry[] => {
  const entries: ToonEntry[] = [];
  // 読み部分にスペースが含まれていてもマッチするように修正
  const regex = /^\s*(\d+),\s*([^,]+),\s*(.+?)\s*$/gm;

  let match;
  while ((match = regex.exec(text)) !== null) {
    entries.push({
      id: parseInt(match[1], 10),
      word: match[2].trim(),
      reading: match[3].trim(),
    });
  }

  return entries;
};

/**
 * パース結果が有効かどうかを判定
 */
export const validateParsedEntries = (
  entries: ToonEntry[],
  expectedCount?: number
): boolean => {
  if (entries.length === 0) return false;
  if (expectedCount !== undefined && entries.length !== expectedCount)
    return false;

  // 全エントリに読みが含まれているか確認
  return entries.every((e) => e.reading && e.reading !== '?');
};

/**
 * 多数決を実行して最終的な読みを決定
 */
export const performMajorityVote = (
  responses: Record<ModelName, ModelResponse>,
  words: string[]
): VoteResult[] => {
  const models: ModelName[] = ['Gemini', 'Claude', 'ChatGPT', 'Perplexity'];

  return words.map((word, index) => {
    const id = index + 1;
    const readings: Record<ModelName, string | null> = {} as Record<
      ModelName,
      string | null
    >;
    const votes: Record<string, number> = {};

    // 各モデルの回答を収集
    models.forEach((model) => {
      const entry = responses[model]?.entries.find((e) => e.id === id);
      const reading = entry?.reading || null;
      readings[model] = reading;

      if (reading) {
        votes[reading] = (votes[reading] || 0) + 1;
      }
    });

    // 最多得票の読みを決定
    let finalReading = '要確認';
    let maxVotes = 0;
    let needsReview = false;

    const sortedVotes = Object.entries(votes).sort((a, b) => b[1] - a[1]);

    if (sortedVotes.length > 0) {
      maxVotes = sortedVotes[0][1];

      // 同率首位があるか確認
      const topVotes = sortedVotes.filter((v) => v[1] === maxVotes);

      if (topVotes.length === 1 && maxVotes >= 2) {
        // 明確な多数決
        finalReading = topVotes[0][0];
      } else {
        // 同率の場合はPerplexityを優先
        needsReview = true;
        if (readings['Perplexity']) {
          finalReading = readings['Perplexity'];
        } else {
          finalReading = topVotes[0][0];
        }
      }
    }

    return {
      id,
      word,
      readings,
      finalReading,
      needsReview,
      votes,
    };
  });
};

/**
 * 最終的なTOON出力を生成
 */
export const generateFinalToon = (results: VoteResult[]): string => {
  const list = results
    .map((r) => `    ${r.id}, ${r.word}, ${r.finalReading}`)
    .join('\n');
  return `\`\`\`TOON
words[${results.length}]{id, word, reading}:
${list}
\`\`\``;
};

/**
 * クリップボードにコピー
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
