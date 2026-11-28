import { useMemo, useState } from 'react';

export function ImpactSimulator() {
  const [dailyTickets, setDailyTickets] = useState<number>(180);
  const [monthlyLaunches, setMonthlyLaunches] = useState<number>(12);

  const metrics = useMemo(() => {
    const monthlyTickets = dailyTickets * 30;
    const technicalQueries = Math.round(monthlyTickets * 0.42);
    const avoidedEscalations = Math.round(technicalQueries * 0.78);
    const hoursSavedEngQa = Math.round((avoidedEscalations * 18) / 60 + monthlyLaunches * 0.75);
    return {
      avoidedEscalations,
      hoursSavedEngQa,
      fcrBefore: 41,
      fcrAfter: 84,
      mttrBeforeMin: 48,
      mttrAfterMin: 3,
    };
  }, [dailyTickets, monthlyLaunches]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-youshop-navy/70">
          Modelagem de Piloto Controlado (30 Dias)
        </span>
        <h2 className="text-xl font-extrabold text-youshop-navy mt-1">
          Projeção de Indicadores Operacionais na YouShop
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Ajuste o volume diário de chamados e picos de lançamento mensais para estimar o ganho em FCR, triagem de falsos bugs e tempo de reprodução de QA.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-bold text-youshop-navy">
            <span>Tickets diários (Creator, Produtor &amp; Comprador)</span>
            <span className="font-mono text-sm">{dailyTickets} / dia</span>
          </div>
          <input
            type="range"
            min={50}
            max={600}
            step={10}
            value={dailyTickets}
            onChange={(e) => setDailyTickets(Number(e.target.value))}
            className="w-full accent-youshop-navy"
          />
        </label>

        <label className="block space-y-2">
          <div className="flex justify-between text-xs font-bold text-youshop-navy">
            <span>Lançamentos com picos de tráfego/mês</span>
            <span className="font-mono text-sm">{monthlyLaunches} / mês</span>
          </div>
          <input
            type="range"
            min={2}
            max={40}
            step={1}
            value={monthlyLaunches}
            onChange={(e) => setMonthlyLaunches(Number(e.target.value))}
            className="w-full accent-youshop-navy"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-youshop-navy text-white p-5">
          <div className="text-xs text-slate-300 font-semibold">FCR Técnico (1º Contato)</div>
          <div className="text-3xl font-extrabold text-youshop-lime mt-2">
            {metrics.fcrBefore}% → {metrics.fcrAfter}%
          </div>
          <p className="text-[11px] text-slate-300 mt-2">
            Atendimento resolve regras de comissão, expiração de janela e webhooks na hora.
          </p>
        </div>

        <div className="rounded-2xl bg-youshop-navy text-white p-5">
          <div className="text-xs text-slate-300 font-semibold">Escalonamentos Evitados/Mês</div>
          <div className="text-3xl font-extrabold text-youshop-lime mt-2">
            {metrics.avoidedEscalations.toLocaleString('pt-BR')}
          </div>
          <p className="text-[11px] text-slate-300 mt-2">
            Chamados de regra/configuração filtrados antes de acionar QA e Engenharia.
          </p>
        </div>

        <div className="rounded-2xl bg-youshop-navy text-white p-5">
          <div className="text-xs text-slate-300 font-semibold">MTTR de Reprodução (QA)</div>
          <div className="text-3xl font-extrabold text-youshop-lime mt-2">
            {metrics.mttrBeforeMin}m → {metrics.mttrAfterMin}m
          </div>
          <p className="text-[11px] text-slate-300 mt-2">
            Agrupamento automático de erros 504 + payload JSON sanitizado pronto.
          </p>
        </div>

        <div className="rounded-2xl bg-youshop-navy text-white p-5">
          <div className="text-xs text-slate-300 font-semibold">Horas Dev/QA Preservadas/Mês</div>
          <div className="text-3xl font-extrabold text-youshop-lime mt-2">
            +{metrics.hoursSavedEngQa}h
          </div>
          <p className="text-[11px] text-slate-300 mt-2">
            Capacidade técnica redirecionada para evolução do ecossistema YouShop.
          </p>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-3">
        Premissas conservadoras da projeção: ~42% dos tickets envolvem verificação técnica (comissão, pagamento ou webhook), 78% são resolvidos no 1º contato com economia média de 18 min por escalonamento evitado + 45 min por incidente de lançamento.
      </p>
    </div>
  );
}
