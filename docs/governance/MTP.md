# MTP — Memorando Técnico Permanente (PMobile)

> **Origem:** adaptado em 17/12/2026 (Missão Produção 02, MISSION_ID bc0b7519) a partir da
> referência **somente de leitura** `workspace-eleanor/Eleanor/docs/continuity/MTP.md` (MTP v1,
> 04/12/2026). Nenhuma configuração ou dado do Eleanor foi copiado; PIM e checkpoints locais do
> PMobile são preservados. O registro inicial do Eleanor não foi reproduzido.

## Protocolo

Antes de qualquer intervenção: recuperar requisitos, autorização, checkpoint e SHA atual (local e
remoto); registrar escopo e riscos. Trabalhar em lotes pequenos, sem sobrescrever mudanças
concorrentes.

Após cada operação, registrar: resultado confirmado; arquivos/funções/tabelas afetados; decisões e
alternativas; SHA anterior/posterior; comandos e resultados de testes; OTA e rollback; pendências e
próximo passo.

Distinguir **intenção**, **execução**, **CI** e **validação física**. Níveis: INFO, SUCCESS, WARN,
ERROR, CRITICAL, CHECKPOINT, ROLLBACK.

Correções de registros são novos eventos; nunca apagamento do histórico. Usar identificador comum
(MISSION_ID) no GitHub e na memória operacional autorizada (`memory/` do workspace PMobile).

Não registrar segredos, dados pessoais, credenciais ou conteúdo privado neste repositório público.
Detalhes privados ficam somente no armazenamento autorizado.

Se um destino falhar, registrar a divergência e reconciliar antes de declarar persistência dupla.

Documentação não exige APK nem OTA; mudanças funcionais seguem os gates
(`docs/governance/QUALITY_GATE.md`) e a OTA oficial assinada. Não reduzir testes para economizar
recursos.

## Registros PMobile

- **Produção 01 (453fb9f1/1dfd8ef8):** SHA auditado `f185aa02bd2cca7a7d73de8cbbbf8a1e9c058145`;
  relatório em `docs/auditoria/AUDITORIA_INTEGRAL_PRODUCAO_01_2026-12-16.md`; PR #102 mesclada em
  `c9533ea1affb07006524c32c5c919b84fe8e4c42`.
- **Produção 02 (bc0b7519):** matriz de funções `SECURITY DEFINER` e investigação de migrations em
  `docs/auditoria/`; relatórios e checkpoints versionados.
- Checkpoints operacionais: apenas no workspace PMobile (`memory/`).
