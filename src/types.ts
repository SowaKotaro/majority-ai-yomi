// TOON形式のエントリ
export interface ToonEntry {
  id: number;
  word: string;
  reading: string;
}

// AIモデルの種類
export type ModelName = 'Gemini' | 'Claude' | 'ChatGPT' | 'Perplexity';

// 各モデルの回答状態
export interface ModelResponse {
  rawText: string;
  entries: ToonEntry[];
  isValid: boolean;
}

// 多数決結果
export interface VoteResult {
  id: number;
  word: string;
  readings: Record<ModelName, string | null>;
  finalReading: string;
  needsReview: boolean;
  votes: Record<string, number>;
}
