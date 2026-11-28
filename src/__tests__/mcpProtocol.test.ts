import { describe, expect, it } from 'vitest';
import { McpHostBus } from '../mcp/servers';

describe('McpHostBus JSON-RPC 2.0', () => {
  it('lista schemas read-only via tools/list', () => {
    const bus = new McpHostBus();
    const res = bus.handleJsonRpc('mcp-checkout-gateway', {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
    });

    expect(res.jsonrpc).toBe('2.0');
    expect(Array.isArray(res.result)).toBe(true);
    expect((res.result as Array<{ readOnly: boolean }>).every((t) => t.readOnly)).toBe(true);
  });

  it('retorna erro JSON-RPC -32601 ao tentar invocar tool de escrita inexistente', () => {
    const bus = new McpHostBus();
    const res = bus.handleJsonRpc('mcp-checkout-gateway', {
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: { name: 'issue_refund', arguments: { orderId: 'ORD-98412' } },
    });

    expect(res.error?.code).toBe(-32601);
  });

  it('consulta transação real por orderId e retorna trace_id vinculado', () => {
    const bus = new McpHostBus();
    const trace = bus.callTool(1, 'mcp-checkout-gateway', 'get_order_transaction', {
      orderId: 'ORD-98440',
    });

    expect(trace.traceId).toBe('trc_ys_55120e');
    expect(trace.rpcResponse.result?.structuredData.found).toBe(true);
  });

  it('diferencia sobreposição de cupom e janela de cookie expirada na atribuição', () => {
    const bus = new McpHostBus();
    const couponCase = bus.callTool(1, 'mcp-creator-attribution', 'get_attribution_trail', {
      ref: 'ORD-98412',
    });
    const expiredCase = bus.callTool(2, 'mcp-creator-attribution', 'get_attribution_trail', {
      ref: 'ORD-98419',
    });

    const trail1 = couponCase.rpcResponse.result?.structuredData.trail as { reasonCode: string };
    const trail2 = expiredCase.rpcResponse.result?.structuredData.trail as { reasonCode: string };

    expect(trail1.reasonCode).toBe('COUPON_OVERRIDES_LINK');
    expect(trail2.reasonCode).toBe('COOKIE_WINDOW_EXPIRED');
  });

  it('retorna fila idempotente preservada quando webhook Nuvemshop responde HTTP 401', () => {
    const bus = new McpHostBus();
    const hookTrace = bus.callTool(1, 'mcp-integrations-webhooks', 'get_webhook_status', {
      target: 'mrc_botanica_88',
    });

    const wh = hookTrace.rpcResponse.result?.structuredData.webhook as {
      lastHttpStatus: number;
      queuedIdempotentOrders: number;
    };
    expect(wh.lastHttpStatus).toBe(401);
    expect(wh.queuedIdempotentOrders).toBe(23);
  });
});
