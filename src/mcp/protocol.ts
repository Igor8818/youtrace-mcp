export type McpServerId =
  | 'mcp-checkout-gateway'
  | 'mcp-creator-attribution'
  | 'mcp-integrations-webhooks'
  | 'mcp-release-telemetry';

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: 'tools/list' | 'tools/call';
  params?: {
    name?: string;
    arguments?: Record<string, string>;
  };
}

export interface McpToolSchema {
  server: McpServerId;
  name: string;
  description: string;
  readOnly: true;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: 'string'; description: string }>;
    required: string[];
  };
}

export interface McpToolContentBlock {
  type: 'text';
  text: string;
}

export interface McpCallToolResult {
  content: McpToolContentBlock[];
  structuredData: Record<string, unknown>;
  traceId: string | null;
  isError?: boolean;
}

export interface JsonRpcResponse<T = unknown> {
  jsonrpc: '2.0';
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
}

export interface McpExecutionTrace {
  step: number;
  server: McpServerId;
  toolName: string;
  qualifiedTool: string;
  latencyMs: number;
  traceId: string | null;
  rpcRequest: JsonRpcRequest;
  rpcResponse: JsonRpcResponse<McpCallToolResult>;
}
