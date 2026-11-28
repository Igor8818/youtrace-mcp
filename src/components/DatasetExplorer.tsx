import { ArrowRight, Code, Database, Webhook } from 'lucide-react';
import { useMemo } from 'react';
import {
  ATTRIBUTION_TRAILS,
  MERCHANT_WEBHOOKS,
  ORDERS,
} from '../data/operationalDataset';
import { McpHostBus } from '../mcp/servers';

interface DatasetExplorerProps {
  onDiagnoseQuery: (prompt: string) => void;
}

export function DatasetExplorer({ onDiagnoseQuery }: DatasetExplorerProps) {
  const toolSchemas = useMemo(() => new McpHostBus().listTools(), []);

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-youshop-navy/70">
              Base Operacional Consultável em Memória
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-youshop-navy">
              Pedidos, Atribuições de Creators e Filas de Webhook
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Clique em qualquer registro abaixo para disparar uma consulta real via JSON-RPC 2.0 no Console MCP.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold bg-slate-100 text-youshop-navy px-3 py-1 rounded-full">
            <Database className="h-3.5 w-3.5" />
            {ORDERS.length} pedidos · {MERCHANT_WEBHOOKS.length} integrações
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-youshop-navy text-white uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-3.5">Pedido</th>
                <th className="py-3 px-3.5">Produto / Tipo</th>
                <th className="py-3 px-3.5">Status Gateway</th>
                <th className="py-3 px-3.5">Atribuição Creator</th>
                <th className="py-3 px-3.5 font-mono">trace_id</th>
                <th className="py-3 px-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {ORDERS.map((order) => {
                const trail = ATTRIBUTION_TRAILS.find((t) => t.orderId === order.orderId);
                const promptForRow = trail
                  ? `Verifique por favor a comissão da creator ${trail.creatorHandle} referente ao pedido ${order.orderId}.`
                  : order.paymentStatus === 'TIMEOUT_504_PIX_INTENT'
                    ? `Cliente relatou erro 504 ao gerar Pix no Combo com Order Bump do pedido ${order.orderId}.`
                    : order.merchantId === 'mrc_botanica_88' || order.merchantId === 'mrc_cursospro_19'
                      ? `O pedido ${order.orderId} foi pago mas ainda não sincronizou no webhook da loja ${order.merchantId}.`
                      : `Por que o pagamento do pedido ${order.orderId} não aprovou no cartão?`;

                return (
                  <tr key={order.orderId} className="hover:bg-slate-50">
                    <td className="py-3 px-3.5 font-mono font-bold text-youshop-navy">
                      {order.orderId}
                    </td>
                    <td className="py-3 px-3.5">
                      <div className="font-bold text-slate-800">{order.productTitle}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{order.comboType}</div>
                    </td>
                    <td className="py-3 px-3.5">
                      <span
                        className={`inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                          order.paymentStatus.startsWith('PAID')
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3.5">
                      {trail ? (
                        <div>
                          <span className="font-semibold text-youshop-navy">{trail.creatorHandle}</span>
                          <span className="block text-[11px] text-slate-500 font-mono">
                            {trail.reasonCode}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Venda direta</span>
                      )}
                    </td>
                    <td className="py-3 px-3.5 font-mono text-slate-600">{order.traceId}</td>
                    <td className="py-3 px-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onDiagnoseQuery(promptForRow)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-youshop-navy text-white font-bold hover:bg-youshop-navyCard transition"
                      >
                        Diagnosticar
                        <ArrowRight className="h-3 w-3 text-youshop-lime" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {MERCHANT_WEBHOOKS.map((wh) => (
            <div
              key={wh.merchantId}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-youshop-navy">
                    <Webhook className="h-3.5 w-3.5" />
                    {wh.provider}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                      wh.lastHttpStatus === 200
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    HTTP {wh.lastHttpStatus}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-800 mt-1">{wh.merchantName}</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Fila idempotente: <strong>{wh.queuedIdempotentOrders} pedido(s)</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onDiagnoseQuery(
                    `Verificar status do webhook e fila de pedidos da loja ${wh.merchantId} (${wh.provider}).`
                  )
                }
                className="text-xs font-bold text-youshop-navy hover:underline inline-flex items-center gap-1"
              >
                Inspecionar via MCP <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-youshop-navy text-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-md">
        <div className="flex items-center gap-2">
          <Code className="h-5 w-5 text-youshop-lime" />
          <div>
            <h3 className="text-base sm:text-lg font-extrabold">
              Catálogo de Tools Registradas (`tools/list`)
            </h3>
            <p className="text-xs text-slate-300">
              Contratos JSON Schema expostos pelos 4 servidores MCP internos (escopo estritamente <code className="text-youshop-lime">readOnly: true</code>).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {toolSchemas.map((schema) => (
            <div
              key={`${schema.server}.${schema.name}`}
              className="rounded-xl bg-youshop-navyDeep border border-white/10 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-youshop-lime">
                  {schema.server}.{schema.name}
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/10 text-slate-200">
                  READ_ONLY
                </span>
              </div>
              <p className="text-xs text-slate-300">{schema.description}</p>
              <pre className="text-[11px] bg-black/30 rounded-lg p-2.5 text-slate-200 overflow-x-auto">
                {JSON.stringify(schema.inputSchema, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
