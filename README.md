# YouTrace MCP

Protótipo funcional de diagnóstico causal para operações de checkout, atribuição de creators, webhooks de e-commerce e triagem de incidentes para QA via **Model Context Protocol (MCP)**.

Desenvolvido por **Igor Sena Hagge** para o **Desafio de Inovação — Programa de Estágio YouShop 2027**.

* **Protótipo no ar (GitHub Pages):** [igor8818.github.io/youtrace-mcp](https://igor8818.github.io/youtrace-mcp/)
* **Pipeline de testes e deploy:** 15 testes automatizados em Vitest (`src/__tests__/`) via GitHub Actions.

---

## Visão Geral do Problema

Em operações que conectam marcas, infoprodutos, produtos físicos, links/cupons de creators e meios de pagamento no mesmo checkout, falhas percebidas na ponta chegam ao suporte como relatos vagos (*"minha comissão não caiu"*, *"Pix travou no combo"*, *"pedidos não chegam na loja"*).

Sem correlação estruturada entre esses sistemas:
- **~80% dos chamados técnicos** (regras de prioridade cupom vs. link, expiração de janela de cookie, maturação D+14, recusa de banco emissor ou token OAuth revogado pelo lojista) geram escalonamentos manuais desnecessários.
- **~20% das regressões reais em produção** ficam diluídas no volume de tickets durante picos de lançamento, atrasando a reprodução pelo time de QA e Desenvolvimento.

---

## Arquitetura do Protótipo

```mermaid
flowchart LR
    In["Relato de Suporte"] --> San["Sanitizador PII (LGPD)"]
    San --> Orch["Orquestrador Causal (Planner / Gemini Opcional)"]
    Orch <--> Bus["Barramento MCP JSON-RPC 2.0 (Read-Only)"]
    Bus --> S1["mcp-checkout-gateway"]
    Bus --> S2["mcp-creator-attribution"]
    Bus --> S3["mcp-integrations-webhooks"]
    Bus --> S4["mcp-release-telemetry"]
    Orch --> Guard["Guardrail Deterministico"]
    Guard --> OutA["Diagnostico no 1o Contato (com trace_id)"]
    Guard --> OutB["Pacote Sanitizado de Reproducao p/ QA"]
```

### Módulos Principais

- `src/security/piiSanitizer.ts`: máscara determinística de CPF (com ou sem pontuação), cartões de pagamento, e-mails e telefones antes de qualquer processamento pelo agente.
- `src/security/guardrailEngine.ts`: validação pós-orquestração garantindo escopo estrito `READ_ONLY`, presença obrigatória de `trace_id` verificável contra alucinações e verificação contra vazamento de PII na saída.
- `src/mcp/protocol.ts` e `src/mcp/servers.ts`: implementação de barramento JSON-RPC 2.0 (`tools/list` e `tools/call`) expondo 6 tools de leitura sobre os 4 domínios internos.
- `src/data/operationalDataset.ts`: base relacional em memória com pedidos, trilhas de atribuição, filas idempotentes de webhooks (Nuvemshop, Shopify, Área de Membros) e clusters de telemetria pós-deploy.
- `src/agent/orchestrator.ts`: planejador determinístico de consultas MCP com adaptador opcional para `function calling` via Google Gemini API (`sessionStorage`).

---

## Execução Local e Testes

Pré-requisito: Node.js 20+.

```bash
npm install
npm test        # Executa suíte Vitest (sanitização LGPD, JSON-RPC MCP, guardrails e orquestrador)
npm run build   # Verificação TypeScript + bundle de produção em dist/
npm run dev     # Servidor local de desenvolvimento
```
