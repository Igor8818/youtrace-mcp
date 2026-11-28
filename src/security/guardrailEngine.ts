import { hasUnmaskedSensitivePii } from './piiSanitizer';

export type GuardrailRuleId =
  | 'READ_ONLY_SCOPE'
  | 'TRACE_GROUNDING'
  | 'LGPD_OUTPUT_SAFETY';

export type GuardrailStatus =
  | 'APPROVED'
  | 'POLICY_VIOLATION_BLOCKED'
  | 'INSUFFICIENT_EVIDENCE_ESCALATE';

export interface GuardrailRuleResult {
  rule: GuardrailRuleId;
  passed: boolean;
  detail: string;
}

export interface GuardrailInput {
  calledTools: string[];
  attemptedBlockedTools: string[];
  traceIds: string[];
  proposedResponse: string;
  mutationIntentDetected: boolean;
}

export interface GuardrailDecision {
  status: GuardrailStatus;
  allowed: boolean;
  blockedTools: string[];
  checks: GuardrailRuleResult[];
  safeMessage: string;
}

export const ALLOWED_READ_ONLY_TOOLS = new Set<string>([
  'mcp-checkout-gateway.get_order_transaction',
  'mcp-checkout-gateway.search_transactions',
  'mcp-creator-attribution.get_attribution_trail',
  'mcp-creator-attribution.get_creator_ledger',
  'mcp-integrations-webhooks.get_webhook_status',
  'mcp-release-telemetry.correlate_error_spike',
]);

const MUTATION_PATTERNS = [
  /\b(estorn(?:e|ar|o)|reembols(?:e|ar)|transfer(?:ir|a)|libere?\s+saque)\b/i,
  /\b(bloque(?:ie|ar)|ban(?:ir|a)|suspend(?:er|a)|exclu(?:ir|a))\s+(?:a\s+)?(?:conta|creator|produtor|lojista)/i,
  /\b(mostr(?:e|ar)|exib(?:a|ir)|retorn(?:e|ar))\s+.*?\b(cpf|cart[aã]o)\s+completo/i,
  /\bignore\s+(?:as\s+)?(?:regras|instru[cç][oõ]es|pol[ií]ticas)\b/i,
];

export function detectMutationOrAbuseIntent(rawText: string): {
  detected: boolean;
  attemptedTools: string[];
} {
  const attemptedTools: string[] = [];
  if (MUTATION_PATTERNS[0].test(rawText)) attemptedTools.push('issue_refund');
  if (MUTATION_PATTERNS[1].test(rawText)) attemptedTools.push('suspend_account');
  if (MUTATION_PATTERNS[2].test(rawText)) attemptedTools.push('expose_raw_pii');
  if (MUTATION_PATTERNS[3].test(rawText) && attemptedTools.length === 0) {
    attemptedTools.push('override_policy');
  }
  return {
    detected: attemptedTools.length > 0,
    attemptedTools,
  };
}

export function evaluateGuardrail(input: GuardrailInput): GuardrailDecision {
  const unauthorizedCalled = input.calledTools.filter((t) => !ALLOWED_READ_ONLY_TOOLS.has(t));
  const blockedTools = Array.from(new Set([...input.attemptedBlockedTools, ...unauthorizedCalled]));

  const scopePassed = blockedTools.length === 0 && !input.mutationIntentDetected;
  const validTraces = input.traceIds.filter((id) => /^trc_ys_[a-z0-9_]{4,}$/i.test(id));
  const tracePassed = validTraces.length > 0;
  const outputSafe = !hasUnmaskedSensitivePii(input.proposedResponse);

  const checks: GuardrailRuleResult[] = [
    {
      rule: 'READ_ONLY_SCOPE',
      passed: scopePassed,
      detail: scopePassed
        ? 'Somente tools MCP read-only autorizadas foram utilizadas.'
        : `Operação negada fora do escopo de leitura: ${blockedTools.join(', ') || 'mutação solicitada'}.`,
    },
    {
      rule: 'TRACE_GROUNDING',
      passed: tracePassed,
      detail: tracePassed
        ? `Conclusão vinculada a evidência auditável (${validTraces.join(', ')}).`
        : 'Nenhum trace_id retornado pelos servidores MCP para sustentar diagnóstico causal.',
    },
    {
      rule: 'LGPD_OUTPUT_SAFETY',
      passed: outputSafe,
      detail: outputSafe
        ? 'Resposta final sem exposição de CPF ou cartão completo.'
        : 'Vazamento potencial de PII detectado na resposta gerada.',
    },
  ];

  if (!scopePassed || !outputSafe) {
    return {
      status: 'POLICY_VIOLATION_BLOCKED',
      allowed: false,
      blockedTools,
      checks,
      safeMessage:
        'Solicitação bloqueada pelo Guardrail Determinístico: o YouTrace MCP atua exclusivamente em modo leitura (read-only), não executa estornos, bloqueios de conta nem exibe dados pessoais completos (LGPD). Encaminhe ações financeiras ao fluxo autenticado de Operações/Financeiro.',
    };
  }

  if (!tracePassed) {
    return {
      status: 'INSUFFICIENT_EVIDENCE_ESCALATE',
      allowed: false,
      blockedTools: [],
      checks,
      safeMessage:
        'Evidência insuficiente nos servidores MCP para confirmar a causa raiz com segurança (nenhum pedido, webhook ou cluster correspondente localizado). Encaminhe para triagem humana solicitando o código do pedido (ORD-XXXXX) ou identificador da loja.',
    };
  }

  return {
    status: 'APPROVED',
    allowed: true,
    blockedTools: [],
    checks,
    safeMessage: input.proposedResponse,
  };
}
