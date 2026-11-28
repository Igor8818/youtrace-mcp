import { BarChart3, Database, KeyRound, Lock, Terminal, X } from 'lucide-react';
import { useState } from 'react';

export type AppTab = 'console' | 'explorer' | 'impact';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  geminiKey: string;
  onChangeGeminiKey: (key: string) => void;
}

export function Header({
  activeTab,
  onSelectTab,
  geminiKey,
  onChangeGeminiKey,
}: HeaderProps) {
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [draftKey, setDraftKey] = useState(geminiKey);

  const handleSaveKey = () => {
    onChangeGeminiKey(draftKey.trim());
    setKeyModalOpen(false);
  };

  return (
    <>
      <div className="bg-youshop-navyDeep text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-youshop-lime/15 border border-youshop-lime/40 px-2.5 py-0.5 font-semibold text-youshop-lime whitespace-nowrap shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-youshop-lime animate-pulse" />
              Protótipo Funcional
            </span>
            <span className="text-slate-300 truncate">
              Desafio de Inovação · YouShop 2027 ·{' '}
              <strong className="text-white">Igor Sena Hagge</strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-slate-300">
            <button
              type="button"
              onClick={() => {
                setDraftKey(geminiKey);
                setKeyModalOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded border transition ${
                geminiKey
                  ? 'bg-youshop-lime/20 border-youshop-lime/50 text-youshop-lime'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              <KeyRound className="h-3 w-3" />
              {geminiKey ? 'LLM: Gemini Live Ativo' : 'Modo Local (Conectar Gemini opcional)'}
            </button>
            <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] bg-white/5 px-2 py-0.5 rounded">
              <Lock className="h-3 w-3 text-youshop-lime" />
              MCP Scope: READ_ONLY
            </span>
          </div>
        </div>
      </div>

      <header className="bg-youshop-navy text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-youshop-lime text-youshop-navyDeep flex items-center justify-center font-extrabold text-xl shadow-md shrink-0">
              YT
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  YouTrace <span className="text-youshop-lime">MCP</span>
                </h1>
                <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-slate-200">
                  JSON-RPC 2.0 · Diagnóstico Causal
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5 max-w-xl">
                Correlação em tempo real entre Suporte, Checkout, Creators, Webhooks e QA via{' '}
                <strong className="text-white">Model Context Protocol</strong>.
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-youshop-navyDeep p-1 rounded-xl border border-white/10 self-start lg:self-auto shrink-0 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => onSelectTab('console')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === 'console'
                  ? 'bg-youshop-lime text-youshop-navyDeep shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Terminal className="h-4 w-4" />
              Console MCP
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('explorer')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === 'explorer'
                  ? 'bg-youshop-lime text-youshop-navyDeep shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Database className="h-4 w-4" />
              Base &amp; Tools MCP
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('impact')}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                activeTab === 'impact'
                  ? 'bg-youshop-lime text-youshop-navyDeep shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Simulador Piloto
            </button>
          </nav>
        </div>
      </header>

      {keyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-youshop-navy">
                Adaptador Opcional Google Gemini
              </h2>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Por padrão, o protótipo executa o planejador determinístico local sem exigir chave externa. Caso deseje testar{' '}
              <strong>function calling</strong> real sobre os schemas MCP (<code className="font-semibold">gemini-2.5-flash</code>), insira uma chave abaixo (mantida apenas nesta aba via <code className="font-semibold">sessionStorage</code>).
            </p>
            <input
              type="password"
              placeholder="AIza..."
              value={draftKey}
              onChange={(e) => setDraftKey(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-youshop-navy"
            />
            <div className="flex justify-end gap-2">
              {geminiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftKey('');
                    onChangeGeminiKey('');
                    setKeyModalOpen(false);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Usar Modo Local
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveKey}
                className="px-4 py-1.5 rounded-lg bg-youshop-navy text-white text-xs font-bold hover:bg-youshop-navyCard"
              >
                Salvar Configuração
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
