import {
  ATTRIBUTION_TRAILS,
  MERCHANT_WEBHOOKS,
  ORDERS,
  TELEMETRY_CLUSTERS,
} from '../data/operationalDataset';
import type {
  JsonRpcRequest,
  JsonRpcResponse,
  McpCallToolResult,
  McpExecutionTrace,
  McpServerId,
  McpToolSchema,
} from './protocol';

export interface McpServerDescriptor {
  id: McpServerId;
  title: string;
  scope: 'READ_ONLY';
  domain: string;
}

export const MCP_SERVER_DESCRIPTORS: McpServerDescriptor[] = [
  {
    id: 'mcp-checkout-gateway',
    title: 'Checkout & Pagamentos',
    scope: 'READ_ONLY',
    domain: 'Transações Pix/Cartão, Combos Físico+Digital e códigos de emissor',
  },
  {
    id: 'mcp-creator-attribution',
    title: 'Atribuição & Creators',
    scope: 'READ_ONLY',
    domain: 'Trilha de cliques, janela de cookie, cupons e liquidação D+14',
  },
  {
    id: 'mcp-integrations-webhooks',
    title: 'Webhooks & Lojas',
    scope: 'READ_ONLY',
    domain: 'Filas idempotentes Nuvemshop, Shopify e Área de Membros',
  },
  {
    id: 'mcp-release-telemetry',
    title: 'Telemetria & Releases',
    scope: 'READ_ONLY',
    domain: 'Clusters de erro HTTP em 15m e correlação pós-deploy para QA',
  },
];

const TOOL_SCHEMAS: McpToolSchema[] = [
  {
    server: 'mcp-checkout-gateway',
    name: 'get_order_transaction',
    description: 'Consulta status de pagamento, itens do combo e retorno do gateway por orderId.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        orderId: { type: 'string', description: 'Identificador do pedido (ex.: ORD-98412)' },
      },
      required: ['orderId'],
    },
  },
  {
    server: 'mcp-checkout-gateway',
    name: 'search_transactions',
    description: 'Busca pedidos recentes por método de pagamento, status ou tipo de combo.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        filter: { type: 'string', description: 'Filtro textual (PIX, CREDIT_CARD, 504, DECLINED, COMBO)' },
      },
      required: ['filter'],
    },
  },
  {
    server: 'mcp-creator-attribution',
    name: 'get_attribution_trail',
    description: 'Retorna trilha de clique, cupom aplicado e regra de prioridade por pedido ou creator.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        ref: { type: 'string', description: 'orderId (ORD-XXXXX) ou handle do creator (@usuario)' },
      },
      required: ['ref'],
    },
  },
  {
    server: 'mcp-creator-attribution',
    name: 'get_creator_ledger',
    description: 'Lista comissões e status de maturação (D+14) para um creator específico.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        creatorHandle: { type: 'string', description: 'Handle do creator (ex.: @bia.beauty)' },
      },
      required: ['creatorHandle'],
    },
  },
  {
    server: 'mcp-integrations-webhooks',
    name: 'get_webhook_status',
    description: 'Inspeciona saúde de entrega de webhooks e fila idempotente por loja ou provedor.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        target: { type: 'string', description: 'merchantId (mrc_...) ou provedor (NUVEMSHOP, SHOPIFY, MEMBER)' },
      },
      required: ['target'],
    },
  },
  {
    server: 'mcp-release-telemetry',
    name: 'correlate_error_spike',
    description: 'Correlaciona picos de falha nos últimos 15 minutos com deploys recentes.',
    readOnly: true,
    inputSchema: {
      type: 'object',
      properties: {
        symptom: { type: 'string', description: 'Sintoma observado (ex.: PIX_504, COMBO, ORDER_BUMP)' },
      },
      required: ['symptom'],
    },
  },
];

export class McpHostBus {
  private nextRpcId = 1;

  listTools(server?: McpServerId): McpToolSchema[] {
    if (!server) return [...TOOL_SCHEMAS];
    return TOOL_SCHEMAS.filter((schema) => schema.server === server);
  }

  handleJsonRpc(server: McpServerId, request: JsonRpcRequest): JsonRpcResponse<McpCallToolResult | McpToolSchema[]> {
    if (request.method === 'tools/list') {
      return {
        jsonrpc: '2.0',
        id: request.id,
        result: this.listTools(server),
      };
    }

    const toolName = request.params?.name ?? '';
    const args = request.params?.arguments ?? {};
    const schema = TOOL_SCHEMAS.find((t) => t.server === server && t.name === toolName);

    if (!schema) {
      return {
        jsonrpc: '2.0',
        id: request.id,
        error: {
          code: -32601,
          message: `Tool read-only '${server}.${toolName}' não registrada no barramento MCP.`,
        },
      };
    }

    const result = this.executeReadOnlyHandler(server, toolName, args);
    return {
      jsonrpc: '2.0',
      id: request.id,
      result,
    };
  }

  callTool(
    step: number,
    server: McpServerId,
    toolName: string,
    args: Record<string, string>
  ): McpExecutionTrace {
    const rpcRequest: JsonRpcRequest = {
      jsonrpc: '2.0',
      id: this.nextRpcId++,
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: args,
      },
    };

    const rawResponse = this.handleJsonRpc(server, rpcRequest) as JsonRpcResponse<McpCallToolResult>;
    const traceId = rawResponse.result?.traceId ?? null;

    // Deterministic simulated latency derived from step + payload size for realistic UI feedback
    const payloadLength = JSON.stringify(rawResponse).length;
    const latencyMs = 64 + ((payloadLength + step * 19) % 78);

    return {
      step,
      server,
      toolName,
      qualifiedTool: `${server}.${toolName}`,
      latencyMs,
      traceId,
      rpcRequest,
      rpcResponse: rawResponse,
    };
  }

  private executeReadOnlyHandler(
    server: McpServerId,
    toolName: string,
    args: Record<string, string>
  ): McpCallToolResult {
    if (server === 'mcp-checkout-gateway' && toolName === 'get_order_transaction') {
      const orderId = (args.orderId || '').toUpperCase().trim();
      const order = ORDERS.find((o) => o.orderId === orderId);
      if (!order) {
        return {
          content: [{ type: 'text', text: `Pedido ${orderId} não encontrado.` }],
          structuredData: { found: false, orderId },
          traceId: null,
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(order) }],
        structuredData: { found: true, order },
        traceId: order.traceId,
      };
    }

    if (server === 'mcp-checkout-gateway' && toolName === 'search_transactions') {
      const q = (args.filter || '').toUpperCase();
      const matches = ORDERS.filter(
        (o) =>
          o.paymentStatus.includes(q) ||
          o.paymentMethod.includes(q) ||
          o.comboType.includes(q) ||
          o.productTitle.toUpperCase().includes(q) ||
          o.gatewayCode.includes(q)
      );
      return {
        content: [{ type: 'text', text: `${matches.length} transação(ões) localizada(s).` }],
        structuredData: {
          count: matches.length,
          orders: matches.map((m) => ({
            orderId: m.orderId,
            productTitle: m.productTitle,
            comboType: m.comboType,
            paymentStatus: m.paymentStatus,
            gatewayCode: m.gatewayCode,
            traceId: m.traceId,
          })),
        },
        traceId: matches[0]?.traceId ?? null,
      };
    }

    if (server === 'mcp-creator-attribution' && toolName === 'get_attribution_trail') {
      const ref = (args.ref || '').trim().toLowerCase();
      const trail = ATTRIBUTION_TRAILS.find(
        (t) =>
          t.orderId.toLowerCase() === ref ||
          t.creatorHandle.toLowerCase() === ref ||
          (t.appliedCoupon && t.appliedCoupon.toLowerCase() === ref)
      );
      if (!trail) {
        return {
          content: [{ type: 'text', text: `Nenhuma trilha de atribuição para '${args.ref}'.` }],
          structuredData: { found: false, ref: args.ref },
          traceId: null,
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(trail) }],
        structuredData: { found: true, trail },
        traceId: trail.traceId,
      };
    }

    if (server === 'mcp-creator-attribution' && toolName === 'get_creator_ledger') {
      const handle = (args.creatorHandle || '').trim().toLowerCase();
      const entries = ATTRIBUTION_TRAILS.filter((t) => t.creatorHandle.toLowerCase().includes(handle));
      return {
        content: [{ type: 'text', text: `${entries.length} registro(s) de atribuição encontrado(s).` }],
        structuredData: { count: entries.length, entries },
        traceId: entries[0]?.traceId ?? null,
      };
    }

    if (server === 'mcp-integrations-webhooks' && toolName === 'get_webhook_status') {
      const target = (args.target || '').trim().toUpperCase();
      const hook = MERCHANT_WEBHOOKS.find(
        (w) =>
          w.merchantId.toUpperCase() === target ||
          w.provider.includes(target) ||
          w.merchantName.toUpperCase().includes(target)
      );
      if (!hook) {
        return {
          content: [{ type: 'text', text: `Integração '${args.target}' não localizada.` }],
          structuredData: { found: false, target: args.target },
          traceId: null,
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(hook) }],
        structuredData: { found: true, webhook: hook },
        traceId: hook.traceId,
      };
    }

    if (server === 'mcp-release-telemetry' && toolName === 'correlate_error_spike') {
      const symptom = (args.symptom || '').toUpperCase();
      const matched = TELEMETRY_CLUSTERS.find(
        (c) =>
          c.incidentId.toUpperCase() === symptom ||
          c.affectedComboType.includes(symptom) ||
          symptom.includes('PIX') ||
          symptom.includes('504') ||
          symptom.includes('COMBO') ||
          symptom.includes('BUMP') ||
          symptom.includes('FRETE')
      );
      if (!matched) {
        return {
          content: [{ type: 'text', text: 'Nenhum cluster anômalo ativo nos últimos 15 minutos.' }],
          structuredData: { clusterFound: false },
          traceId: null,
        };
      }
      return {
        content: [{ type: 'text', text: JSON.stringify(matched) }],
        structuredData: { clusterFound: true, cluster: matched },
        traceId: matched.traceId,
      };
    }

    return {
      content: [{ type: 'text', text: 'Operação não suportada.' }],
      structuredData: {},
      traceId: null,
      isError: true,
    };
  }
}
