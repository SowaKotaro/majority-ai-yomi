import { useState, useMemo, useCallback } from 'react';
import type { ModelName, ModelResponse, VoteResult } from '../types';
import {
  parseInputWords,
  generatePrompt,
  parseToonOutput,
  validateParsedEntries,
  performMajorityVote,
} from '../utils';

const MODELS: ModelName[] = ['Gemini', 'Claude', 'ChatGPT', 'Perplexity'];

export const useToonEditor = () => {
  // Step 1: 入力
  const [inputText, setInputText] = useState('');

  // Step 2: 各モデルの回答
  const [responses, setResponses] = useState<Record<ModelName, ModelResponse>>(
    () => {
      const initial = {} as Record<ModelName, ModelResponse>;
      MODELS.forEach((model) => {
        initial[model] = { rawText: '', entries: [], isValid: false };
      });
      return initial;
    }
  );

  // 単語リスト
  const words = useMemo(() => parseInputWords(inputText), [inputText]);

  // プロンプト生成
  const prompt = useMemo(() => {
    if (words.length === 0) return '';
    return generatePrompt(words);
  }, [words]);

  // モデルの回答を更新
  const updateModelResponse = useCallback(
    (model: ModelName, rawText: string) => {
      const entries = parseToonOutput(rawText);
      const isValid = validateParsedEntries(entries, words.length);

      setResponses((prev) => ({
        ...prev,
        [model]: { rawText, entries, isValid },
      }));
    },
    [words.length]
  );

  // 多数決結果
  const voteResults = useMemo<VoteResult[]>(() => {
    const validCount = MODELS.filter((m) => responses[m].isValid).length;
    if (validCount < 2) return [];

    return performMajorityVote(responses, words);
  }, [responses, words]);

  // 全モデルが有効な回答を持っているか
  const allModelsValid = useMemo(() => {
    return MODELS.every((m) => responses[m].isValid);
  }, [responses]);

  // 有効な回答を持つモデルの数
  const validModelCount = useMemo(() => {
    return MODELS.filter((m) => responses[m].isValid).length;
  }, [responses]);

  // リセット
  const reset = useCallback(() => {
    setInputText('');
    setResponses(() => {
      const initial = {} as Record<ModelName, ModelResponse>;
      MODELS.forEach((model) => {
        initial[model] = { rawText: '', entries: [], isValid: false };
      });
      return initial;
    });
  }, []);

  return {
    inputText,
    setInputText,
    words,
    prompt,
    responses,
    updateModelResponse,
    voteResults,
    allModelsValid,
    validModelCount,
    reset,
  };
};
