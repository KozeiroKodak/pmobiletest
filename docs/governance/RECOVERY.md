# RECOVERY — Recuperação Automática (PMobile)

> **Origem:** reconstruído localmente em 17/12/2026 (Missão Produção 02) a partir da
> "Política de recuperação automática V5" do `AGENTS.md` do workspace PMobile e dos fluxos de
> recuperação observados e comprovados nas Missões Produção 01 (453fb9f1/1dfd8ef8).
> **Verificado:** este documento não existe na referência Eleanor (uso apenas de leitura); sem
> cópia cross-projeto.

## Gatilho

Interrupção de servidor/reboot detectada pelo orquestrador: `boot_id`/`interruption_reason`
(`BOOT_CHANGED`, `EXECUTION_FAILURE`) nos arquivos de missão
(`~/.local/state/acpx-notify/pmobile.mission.json` ou diretório temporário da missão).

## Política

- Para missões de execução explicitamente autorizadas pelo usuário, usar exclusivamente:
  `ACPX_RECOVERY_POLICY=RESUME_AUTHORIZED /home/pmobile/.local/bin/acpx-notify pmobile "INSTRUÇÃO ORIGINAL"`.
- Reutilizar exclusivamente a sessão ACPX `pmobile-principal`; **nunca** criar sessão alternativa
  como fallback; se indisponível, comunicar o erro.
- Preservar integralmente escopo e autorizações; **não amplie permissões durante a recuperação**.
- Antes de retomar alterações, **reconciliar o estado real** do projeto (arquivos, branches, SHAs,
  PRs remotas, artefatos já criados).
- Não repetir commits, migrations, merges ou publicações OTA já comprovados.
- Merge e OTA somente quando originalmente autorizados e com gates aprovados.
- **Código de saída zero não comprova conclusão**: verificar artefatos com evidência (bytes,
  hash, CI no SHA exato, estado remoto).
- Não contornar permissões negadas; informar bloqueios reais com evidência verificável.
- Credenciais: nunca criar, alterar ou expor; se faltando, informar o bloqueio (ex.: B1/B2 da
  Produção 01, resolvidos pelo supervisor sem alteração pela missão).

## Fluxo de retomada (comprovado em Produção 01)

1. Ler o arquivo de missão; confirmar `mission_id`, `agent: pmobile` e `recovery_policy`.
2. Conferir repositório/branch/SHA local; `ls-remote` apenas se a instrução original permitir rede.
3. Reconciliar: o artefato-alvo já existe? Já foi commitado/publicado? Não sobrescrever.
4. Executar somente etapas permitidas; documentar cada evidência (comando → saída).
5. Atualizar checkpoint em `memory/` (workspace PMobile) e reportar com SHAs, testes e pendências.
6. Não declarar conclusão apenas pelo encerramento do ACPX.
