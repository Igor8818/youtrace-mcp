import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  diagnoseTicket,
  GUIDED_CASES,
  type DiagnosticSessionResult,
} from './agent/orchestrator';
import { DatasetExplorer } from './components/DatasetExplorer';
import { DiagnosticConsole } from './components/DiagnosticConsole';
import { Header, type AppTab } from './components/Header';
import { ImpactSimulator } from './components/ImpactSimulator';

const SESSION_KEY_STORAGE = 'youtrace_gemini_api_key';

export default function App() {
  const isInstantMode = useMemo(() => {
    if (typeof window === 'undefined') return true;
    return new URLSearchParams(window.location.search).get('instant') === '1';
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>('console');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(GUIDED_CASES[0].id);
  const [customMode, setCustomMode] = useState<boolean>(false);
  const [customPrompt, setCustomPrompt] = useState<string>(
    'Verifique por favor a comissão da creator @lucas.tech referente ao pedido ORD-98419.'
  );
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return window.sessionStorage.getItem(SESSION_KEY_STORAGE) ?? '';
  });

  const [sessionResult, setSessionResult] = useState<DiagnosticSessionResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [visibleStage, setVisibleStage] = useState<number>(isInstantMode ? 4 : 1);
  const [replayNonce, setReplayNonce] = useState<number>(0);

  const handleUpdateGeminiKey = (key: string) => {
    setGeminiKey(key);
    if (typeof window !== 'undefined') {
      if (key) window.sessionStorage.setItem(SESSION_KEY_STORAGE, key);
      else window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  };

  const executeDiagnosis = useCallback(
    async (inputText: string) => {
      setIsRunning(true);
      if (!isInstantMode) setVisibleStage(1);

      const res = await diagnoseTicket(inputText, { geminiApiKey: geminiKey || undefined });
      setSessionResult(res);
      setIsRunning(false);

      if (isInstantMode) {
        setVisibleStage(4);
      }
    },
    [geminiKey, isInstantMode]
  );

  useEffect(() => {
    const activePrompt = customMode
      ? customPrompt
      : (GUIDED_CASES.find((c) => c.id === selectedCaseId) ?? GUIDED_CASES[0]).prompt;

    void executeDiagnosis(activePrompt);
  }, [selectedCaseId, customMode, replayNonce, executeDiagnosis]);

  useEffect(() => {
    if (isInstantMode || isRunning) return;
    setVisibleStage(1);
    const t1 = setTimeout(() => setVisibleStage(2), 180);
    const t2 = setTimeout(() => setVisibleStage(3), 420);
    const t3 = setTimeout(() => setVisibleStage(4), 680);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [sessionResult, isInstantMode, isRunning]);

  const handleSelectGuidedCase = (caseId: string) => {
    setCustomMode(false);
    setSelectedCaseId(caseId);
  };

  const handleEnableCustomMode = (initialPrompt?: string) => {
    if (initialPrompt) {
      setCustomPrompt(initialPrompt);
    }
    setCustomMode(true);
    setSelectedCaseId(null);
    setReplayNonce((n) => n + 1);
  };

  const handleDiagnoseFromExplorer = (prompt: string) => {
    setCustomPrompt(prompt);
    setCustomMode(true);
    setSelectedCaseId(null);
    setActiveTab('console');
    setReplayNonce((n) => n + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-youshop-canvas text-youshop-ink">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        geminiKey={geminiKey}
        onChangeGeminiKey={handleUpdateGeminiKey}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'console' && sessionResult && (
          <DiagnosticConsole
            selectedCaseId={selectedCaseId}
            customMode={customMode}
            customPrompt={customPrompt}
            sessionResult={sessionResult}
            isRunning={isRunning}
            visibleStage={visibleStage}
            onSelectGuidedCase={handleSelectGuidedCase}
            onEnableCustomMode={handleEnableCustomMode}
            onChangeCustomPrompt={setCustomPrompt}
            onRunCustomPrompt={() => void executeDiagnosis(customPrompt)}
            onReplayTrace={() => setReplayNonce((n) => n + 1)}
          />
        )}

        {activeTab === 'explorer' && (
          <DatasetExplorer onDiagnoseQuery={handleDiagnoseFromExplorer} />
        )}

        {activeTab === 'impact' && <ImpactSimulator />}
      </main>
    </div>
  );
}
