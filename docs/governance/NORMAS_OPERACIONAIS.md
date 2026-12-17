# Normas Operacionais Universais — v1

> **Origem:** Missão de Treinamento 03 (MISSION_ID a36332e7-9532-41eb-a5e6-eb9832f2773a,
> 17/12/2026). Síntese das lições comprovadas das Missões de Produção 01 (453fb9f1/1dfd8ef8) e
> 02 (bc0b7519). **Universais: independentes de fornecedor, modelo, plataforma e nível de
> raciocínio.** Aplicam-se a qualquer agente que opere neste repositório ou no workspace
> correspondente. Reincidência = violação de norma, registrada no MTP/checkpoint.
> Espelho local: `AGENTS.md` do workspace (seção "Normas operacionais universais — v1").

## N1 — Gates nunca em pipe

Jamais piping de comando cujo exit code decide algo (`cmd | tail` mascara o código de saída).
Verificar CI/gates consultando check-runs do SHA exato do head ou watcher sem pipe. Exit code
zero não comprova conclusão: verificar artefatos (bytes, hash, estado remoto).
*Lição: na PR documental #103 (Produção 02), o gate passou por pipe e o merge prosseguiu sem
verificação ao vivo; o resultado foi confirmado post-mortem como SUCCESS — falha de observação,
não de conformidade.*

## N2 — Verificar remoto e local após operações

Após push/merge/pull, confirmar estado remoto (`ls-remote`, visão da PR) e local. Antes de
`pull`/`merge`/`checkout`, confirmar a branch pretendida.
*Lição: em Produção 02, um fast-forward ocorreu na branch errada e o `main` local ficou
defasado, gerando alarme falso "behind". Reprodução controlada em teste comportamental local
(teste N2 da Missão Treinamento 03).*

## N3 — Autoaprovação proibida

Quem produz uma entrega não declara a própria aprovada; a avaliação final pertence a instância
independente/supervisor. Ressalvas de revisão própria são sempre registradas.
*Lição: o relatório da Produção 02 registrou "aprovação com ressalva" para a própria PR #103 —
termo impróprio; o correto é "gate aprovado + revisão própria com ressalva, avaliação final
cabível ao supervisor".*

## N4 — Isolamento em listagens

Comandos que listam recursos da conta (projetos, repositórios, sessões) devem ser filtrados para
o alvo da missão antes de gerar saída; metadados de outros projetos não são reproduzidos em
relatórios nem logs.
*Lição: `supabase projects list` (Produção 01/02) expôs metadados de um projeto de outro
projeto da mesma conta na saída bruta; nada foi reproduzido e nenhuma operação foi dirigida a
outro projeto — mas o filtro deveria ter sido aplicado na origem.*

## N5 — Heurísticas validadas antes de conclusões em massa

Classificações por regex/ACL/marcadores exigem amostra contra casos reais e leitura integral dos
itens sinalizados. "Pendente de leitura individual" é estado legítimo; não fechar à força.
*Lição: na auditoria de funções (Produção 02), a regex inicial `p_credencial` não casava com
`p_admin_credencial` (falsos negativos) e a lista de helpers omiteu
`pmobile_rastreio_admin_validar` (21 funções "pendentes" que depois se provaram delegadas).*

## N6 — Veracidade temporal de estado

Não descrever estado futuro no presente ("PR draft, não mesclada" somente após existir). Alarmes
falsos são documentados como tal, com a resolução.
*Lição: o relatório da Produção 02 descreveu a branch de preparo como "PR draft" antes de a PR
existir; e o alarme "behind 2" foi resolvido e documentado como falso alarme.*

## N7 — Relatório PT-BR e classificação

Relatórios técnicos em português brasileiro, distinguindo **comprovado / parcialmente
comprovado / não comprovado**; bloqueios informados sem contorno; recuperáveis resolvidos
autonomamente dentro das autorizações.

## N8 — Economia de tokens

Agregados antes de listagens completas; não repetir etapas já evidenciadas; referenciar seções de
relatórios em vez de reler arquivos; filtros (`--jq`, `grep -c`) em vez de dumps.

## N9 — Mudança reversível e aditiva

Preferir alterações somente-documentais em branch dedicada; SQL preparado marcado "NÃO APLICADO"
com rollback e condições de staging; merge e OTA somente com autorização específica e gates
aprovados.

## N10 — Credenciais e isolamento de projetos

Nunca criar, alterar ou expor credenciais; keyring/segredo ausente é bloqueio a reportar. Não
acessar nem escrever em outros projetos; referência somente de leitura apenas com autorização
explícita, declarada no relatório.

## Validação reprodutível

- Testes comportamentais locais (workspace): semântica de pipe (N1), reprodução git do alarme
  falso (N2) e presença das normas N1–N10 — suíte da Missão Treinamento 03, 17/17 verdes.
- Teste de repositório: `tests/normas-operacionais.test.cjs` (deste PR) valida a presença e o
  conteúdo mínimo destas normas + guardas dos gates PIM.
- Normas universais: nenhuma referência a fornecedor, modelo, plataforma ou nível de raciocínio
  é necessária para aplicá-las.
