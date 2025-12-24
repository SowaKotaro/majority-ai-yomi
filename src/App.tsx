import { useState } from 'react';
import { RotateCcw, BookOpen, Vote, List } from 'lucide-react';
import { InputSection, AIPasteSection, ResultSection, MarkdownConverter } from './components';
import { useToonEditor } from './hooks/useToonEditor';

type TabType = 'ensemble' | 'markdown';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('ensemble');
  const {
    inputText,
    setInputText,
    words,
    prompt,
    responses,
    updateModelResponse,
    voteResults,
    validModelCount,
    reset,
  } = useToonEditor();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                TOON Reading Ensemble Editor
              </h1>
              <p className="text-xs text-gray-500">
                複数AIの多数決で正確な読みを抽出
              </p>
            </div>
          </div>
          {activeTab === 'ensemble' && (
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors text-sm"
            >
              <RotateCcw size={16} />
              リセット
            </button>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="max-w-6xl mx-auto px-4">
          <nav className="flex gap-1">
            <button
              onClick={() => setActiveTab('ensemble')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'ensemble'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Vote size={16} />
              多数決エディタ
            </button>
            <button
              onClick={() => setActiveTab('markdown')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'markdown'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <List size={16} />
              Markdown変換
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {activeTab === 'ensemble' ? (
          <>
            <InputSection
              inputText={inputText}
              onInputChange={setInputText}
              prompt={prompt}
              wordCount={words.length}
            />

            {words.length > 0 && (
              <AIPasteSection
                responses={responses}
                onUpdateResponse={updateModelResponse}
                expectedCount={words.length}
                validCount={validModelCount}
              />
            )}

            {words.length > 0 && <ResultSection results={voteResults} />}
          </>
        ) : (
          <MarkdownConverter />
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-sm text-gray-400">
        開発環境専用ツール • データはブラウザ内のみで処理されます
      </footer>
    </div>
  );
}

export default App;
