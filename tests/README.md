# Suíte de Testes — Toponímia Urbana de Ouro Branco

Estrutura organizada para o **Projeto Final de Qualidade de Software**:

- `tests/unit/` — **Testes de Unidade** (Vitest) para funções puras e regras de negócio.
- `tests/integration/` — **Testes de Integração** (Vitest + Testing Library + jsdom) seguindo a abordagem **Bottom-up**.
- `tests/e2e/` — **Testes Caixa Preta (E2E)** automatizados na interface gráfica (Playwright).

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm test` | Executa todos os testes de unidade e integração (Vitest) |
| `npm run test:unit` | Executa apenas os testes de unidade |
| `npm run test:integration` | Executa apenas os testes de integração |
| `npm run test:coverage` | Executa Vitest com relatório de cobertura V8 (`coverage/`) |
| `npm run test:e2e` | Executa os testes caixa-preta na UI com Playwright |
| `npm run test:e2e:report` | Abre o relatório HTML do Playwright (`playwright-report/`) |
