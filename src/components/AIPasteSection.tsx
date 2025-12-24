import { CheckCircle, XCircle, Bot } from 'lucide-react';
import type { ModelName, ModelResponse } from '../types';

interface ModelInputProps {
  model: ModelName;
  response: ModelResponse;
  onUpdate: (text: string) => void;
  expectedCount: number;
}

const modelColors: Record<ModelName, { bg: string; border: string; text: string }> = {
  Gemini: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700' },
  Claude: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
  ChatGPT: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700' },
  Perplexity: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700' },
};

const ModelInput = ({ model, response, onUpdate, expectedCount }: ModelInputProps) => {
  const colors = modelColors[model];
  const hasContent = response.rawText.length > 0;

  return (
    <div className={`rounded-lg border-2 ${colors.border} ${colors.bg} p-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bot size={18} className={colors.text} />
          <span className={`font-semibold ${colors.text}`}>{model}</span>
        </div>
        {hasContent && (
          <div className="flex items-center gap-1">
            {response.isValid ? (
              <>
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-xs text-green-600 font-medium">
                  OK ({response.entries.length}/{expectedCount})
                </span>
              </>
            ) : (
              <>
                <XCircle size={16} className="text-red-500" />
                <span className="text-xs text-red-500 font-medium">
                  NG ({response.entries.length}/{expectedCount})
                </span>
              </>
            )}
          </div>
        )}
      </div>
      <textarea
        value={response.rawText}
        onChange={(e) => onUpdate(e.target.value)}
        placeholder={`${model}からの回答をペースト...`}
        className="w-full h-32 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none font-mono text-xs bg-white"
      />
    </div>
  );
};

interface AIPasteSectionProps {
  responses: Record<ModelName, ModelResponse>;
  onUpdateResponse: (model: ModelName, text: string) => void;
  expectedCount: number;
  validCount: number;
}

export const AIPasteSection = ({
  responses,
  onUpdateResponse,
  expectedCount,
  validCount,
}: AIPasteSectionProps) => {
  const models: ModelName[] = ['Gemini', 'Claude', 'ChatGPT', 'Perplexity'];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <span className="text-purple-600 font-bold text-sm">2</span>
          </div>
          <h2 className="text-lg font-semibold text-gray-800">AI回答ペースト</h2>
        </div>
        <div className="text-sm text-gray-500">
          {validCount}/4 モデルが有効
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        各AIのWeb UIからTOON形式の回答をコピーして、対応するエリアにペーストしてください。
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {models.map((model) => (
          <ModelInput
            key={model}
            model={model}
            response={responses[model]}
            onUpdate={(text) => onUpdateResponse(model, text)}
            expectedCount={expectedCount}
          />
        ))}
      </div>
    </div>
  );
};
