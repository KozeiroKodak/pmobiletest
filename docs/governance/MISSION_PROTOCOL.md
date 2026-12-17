# MISSION_PROTOCOL — Missões de Produção (PMobile)

> **Origem:** reconstruído localmente em 17/12/2026 (Missão Produção 02) a partir das convenções
> de missão observadas e comprovadas nas Missões Produção 01 (453fb9f1-6590-4071-839c-0910e06dbd87
> / 1dfd8ef8-8256-4d9d-829c-24e6ae87cb74) e Produção 02 (bc0b7519-d0de-4199-b44c-e3979b22fc16).
> **Verificado:** este documento não existe na referência Eleanor (uso apenas de leitura); sem
> cópia cross-projeto.

## Estrutura de uma missão

- **MISSION_ID:** identificador único (UUID) registrado no checkpoint e nos relatórios.
- **Escopo e autorizações:** definidos explicitamente pelo proprietário; preservar integralmente;
  nunca ampliar. Autorizações negadas não são contornadas.
- **Restrições típicas:** sem merge, sem OTA, sem alteração de banco de produção, credenciais,
  infraestrutura, Eleanor/IA, rulesets do GitHub ou APIs pagas — salvo autorização explícita.
- **Governança aplicável:** `AGENTS.md` (workspace e repositório), PIM (`docs/PIM.md`),
  `docs/governance/QUALITY_GATE.md`, `docs/governance/MTP.md`, `docs/governance/TOKEN_ECONOMY.md`,
  `docs/governance/RECOVERY.md`.

## Execução

1. Confirmar estado: repositório, branch, SHA (local + remoto), working tree, PRs abertas,
   checkpoint anterior (PIM regra 1).
2. Reconciliar progresso anterior antes de escrever; não repetir etapas comprovadas.
3. Trabalhar com **evidência verificável**: comando → saída; CI no SHA exato; artefatos com
   bytes/hash; nada de "conclusão por encerramento".
4. Classificar achados **P0–P3** (P0 crítico/exploração ativa · P1 alto · P2 médio · P3 baixo) com
   arquivo, localização, evidência, causa raiz, impacto, correção proposta e testes necessários.
5. Bloqueios recuperáveis: resolver autonomamente dentro das autorizações. Bloqueios não
   recuperáveis (ex.: credencial): informar sem contornar.
6. **Somente documentação:** branch dedicada + PR draft (reserva PIM com agente, base, SHA e
   caminhos) + gate `integridade`; merge apenas quando autorizado e após gates aprovados.
7. **Mudanças funcionais:** branch de preparo dedicada; nunca aplicadas em produção dentro de
   missões de auditoria/remediação documental; OTA somente pelo fluxo oficial com autorização
   específica. SQL preparado é marcado "NÃO APLICADO" e exige teste em staging antes.

## Entrega

- Relatório versionado em `docs/auditoria/` com SHA auditado, cobertura de arquivos, matriz de
  conformidade, problemas, correções, testes, bloqueios e plano de remediação incremental.
- Checkpoint em `memory/` (workspace PMobile) com evidências e pendências.
- Resumo ao canal de comandos (Telegram) com SHAs, testes, links, bloqueios; distinguir
  passou / falhou / pendente / não executado; não declarar validação física ou publicação sem
  evidência (PIM regra 7).
