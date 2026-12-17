# PMobile — Quality Gate / Baseline

> **Origem:** regras de release adaptadas em 17/12/2026 (Missão Produção 02) da referência
> **somente de leitura** `workspace-eleanor/Eleanor/docs/quality-gate.md` (03/12/2026), combinada
> com os gates já existentes no repositório PMobile. Métricas específicas do Eleanor (voz, ASR,
> Gemma/Qwen) NÃO foram copiadas — não se aplicam ao PMobile.

## Release rule

- Congelar o SHA exato da main antes de pedir/publicar OTA. Nunca mutar a main durante publicação
  assinada pendente; stage follow-ups separadamente.
- Requisição falhada ou obsoleta não é novo release. Publicação obsoleta é bloqueada e reportada,
  não substituída.
- Não desabilitar lint, verificação de hash, assinaturas ou testes.
- Mudanças de backend devem preservar autenticação do proprietário e comportamento de clientes
  legados.
- Toda funcionalidade nova exige teste de regressão reproduzível e nível de validação declarado
  (host, build Android, dispositivo físico).
- **Evidência ausente não é aprovação.** Validação automatizada não é certificação em dispositivo
  físico.

## Gates obrigatórios existentes (verificados em Produção 01)

1. **Gate PIM** (`.github/workflows/pim-global.yml`, check `integridade`, gatilho `pull_request`):
   diff completo, remoção crítica (`.github/`, `scripts/`, `tests/`, `AGENTS.md`, `PIM.md`,
   `manifest.json`, `build.gradle`), reduções >40% sem revisão, redução de asserções em arquivos de
   teste, sobreposição com PRs anteriores.
2. **Preflight OTA V2** (`.github/workflows/ota-publish.yml`): `node --test tests/*.test.cjs`
   (suíte completa), sentinelas `index.html`/`style.css`/`script.js` + `window.PMOBILE_OK = true`,
   manifesto JSON válido (semver tripla, SHA-256, `sizeBytes`).
3. **OTA nativa:** `validate-native-ota.yml` (`bash -n` do script de publicação +
   `tests/native-ota-publish.test.cjs`).
4. **Identidade:** `android-main-build.yml` valida ícone monocromático fixo e logo CBA interno.
5. **Testes por módulo:** workflows `test-confirmar-local`, `test-dados-locais`,
   `test-rastreio-coletado`, `test-rastreio-linhas`.
6. **Rollback:** por revert; nunca reset destrutivo (PIM). Preservar último release válido.

## Pendências de gate (achados Produção 01)

- **ACH-01 (P1):** o gate PIM só dispara em PR; push direto em main o omite e a OTA publica
  automaticamente. Remediação: ruleset em `main` exigindo PR + check `integridade` (ação do
  proprietário — não autorizada nesta missão).
- Validação física em dispositivo Android permanece pendente e deve ser declarada como tal
  (PROJECT_STATUS §21).

## Escala de gravidade usada nas auditorias

P0 crítico (exploração ativa/perda de dados) · P1 alto · P2 médio · P3 baixo.
