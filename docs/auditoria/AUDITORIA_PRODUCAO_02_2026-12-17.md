# MISSÃO DE PRODUÇÃO 02 — REMEDIAÇÃO E GOVERNANÇA PMOBILE

- **MISSION_ID:** bc0b7519-d0de-4199-b44c-e3979b22fc16
- **Data (UTC):** 2026-12-17 ~03:00–04:00
- **Base auditada:** main `c9533ea1affb07006524c32c5c919b84fe8e4c42` (merge da PR #102); SHA auditado da Produção 01: `f185aa02bd2cca7a7d73de8cbbbf8a1e9c058145`
- **Autorizações:** commits, PRs e merge de alterações exclusivamente documentais após gates; correções documentais/governança e testes de segurança não destrutivos; SQL/correções funcionais **preparados** sem aplicar em produção. **Não autorizado (respeitado):** banco de produção, credenciais, infraestrutura, Eleanor (alterações), rulesets do GitHub, merge/OTA além do documental, APIs pagas.

## 1. Recuperação e merge da PR #102 (itens 1–2)

- Recuperação: `gh pr view 102` → files = 1 (`docs/auditoria/AUDITORIA_INTEGRAL_PRODUCAO_01_2026-12-16.md`, +291/-0, somente documentação); check `integridade` **SUCCESS** no head `7a06ca9ffcc36b046dd21fb4024ebc1ca4046d02`; `mergeable: MERGEABLE`, `mergeStateStatus: CLEAN` (main não havia avançado: `f185aa02`).
- Revisão: conteúdo já evidenciado na Produção 01 (todos os achados com comando/saída reproduzíveis). **Aprovação com ressalva registrada:** revisão independente plena exigiria terceiro revisor; o merge foi executado por instrução explícita do proprietário ("faça merge da PR documental #102") após gates aprovados.
- Execução: `gh pr ready 102` → `gh pr merge 102 --merge` → **MERGED**, merge commit `c9533ea1affb07006524c32c5c919b84fe8e4c42`, `mergedAt 2026-12-17T03:05:17Z`. Local: fast-forward de `f185aa02` para `c9533ea`.
- Efeito colateral verificado: push da main apenas com `.md` — caminhos do `ota-publish.yml` (html/css/js) **não** correspondem → nenhuma OTA publicada (restrição cumprida por design do pipeline).

## 2. Governança restaurada (item 3)

Investigação na Eleanor (**somente leitura**, conforme autorização):

- Encontrados: `workspace-eleanor/Eleanor/docs/continuity/MTP.md` (MTP v1, 7 linhas) e `workspace-eleanor/Eleanor/docs/quality-gate.md` (25 linhas). Also corroborou que a "PR #61" roteada por engano em 16/12 pertence ao Eleanor (`pr61-branch/docs/continuity/MTP.md` no tmp do workspace Eleanor).
- **Não existem** na Eleanor: `TOKEN_ECONOMY.md`, `RECOVERY.md`, `MISSION_PROTOCOL.md` (listagem completa de `*.md` verificada).

Restauração no PMobile (`docs/governance/`):

| Documento | Origem declarada no arquivo |
|---|---|
| `MTP.md` | Adaptado da referência Eleanor (MTP v1), conteúdo PMmobile, sem cópia de configuração/dados |
| `QUALITY_GATE.md` | Regras de release adaptadas da referência Eleanor + gates PMobile existentes (pim-global, preflight OTA V2, native-ota, identidade) |
| `TOKEN_ECONOMY.md` | Reconstruído de fontes próprias (PIM regra 4 + convenções de missão); inexistente na Eleanor |
| `RECOVERY.md` | Reconstruído da Política de recuperação V5 do AGENTS.md + fluxos comprovados Produção 01; inexistente na Eleanor |
| `MISSION_PROTOCOL.md` | Reconstruído das convenções das missões Produção 01/02; inexistente na Eleanor |

Nenhuma configuração ou dado do Eleanor foi copiado; PIM e checkpoints locais preservados (exigência do próprio PIM).

## 3. Auditoria individual das 111 funções SECURITY DEFINER (item 4)

Dados ao vivo (somente leitura, wrapper oficial, projeto restrito): **119 funções definer** (111 public + 8 private), dono `postgres` em 119/119, **`search_path` fixo em 119/119 (0 risco)**.

Classificação final (matriz completa em `docs/auditoria/FUNCOES_SECURITY_DEFINER_MATRIZ_2026-12-17.md`):

- **22×** validação inline de credencial (`crypt`/`digest`) — incluindo `autenticar_usuario` (2 args), `pmobile_admin_*` e família de cadastro.
- **67×** delegação a helpers de validação conhecidos (`private.pmobile_validar_usuario`, `pmobile_local_autorizar`, `private.pmobile_foto_credencial_id`, `pmentregas_motorista_autorizado`).
- **9×** delegação → `pmobile_rastreio_admin_validar` (ADMIN via validador privado) + **3×** cadeia `listar_v3→v2`, `v4→v3`, `v5→v4` (corpos lidos; credenciais propagadas até função validada).
- **8× private** internas (7 com ACL `postgres` apenas; 1 exceção → ACH-19).
- **3× push interno** (`service_role`/Bearer header).
- **4× exposição pública por design** (leitura/fluxo de cadastro com validação de entrada) + 2 stubs triviais conformes + 1 legado desativado (`criar_senha_usuario` antigo → `RAISE EXCEPTION`).
- **0 pendentes** de leitura individual.

Corpos lidos individualmente nesta missão: `autenticar_usuario` (ambos os overloads), `criar_senha_usuario` (legado), `listar_locais_ocupados`, `obter_limpeza_contagens_manuais`, `pmobile_tema_global_obter`, `solicitar_cadastro_usuario`, `pmobile_admin_listar_credenciais_v2`, `pmobile_rastreio_admin_validar`, `pmobile_rastreio_listar_v3/v4/v5`, além dos SQLs de referência das credenciais administrativas e fotos de perfil (Produção 01).

**Novos achados (todos P3):**

- **ACH-18 — Sonda de enumeração:** `autenticar_usuario(p_usuario)` (1 arg) retorna metadados de contas com token pendente sem senha. Cliente web **não usa** este overload (`script.js:822,1245` usam 2 args). Hardening preparado (não aplicado).
- **ACH-19 — ACL default PUBLIC** em `private.pmobile_validar_usuario` (única no banco). Mitigação efetiva: schema `private` não exposto pelo PostgREST. Hardening preparado (não aplicado).
- **ACH-20 — Drift de documentação:** `pmobile_admin_listar_credenciais_v2` presente na produção, ausente do `sql/` do repositório. Referência recuperada do banco (somente leitura) em `sql/pmobile_admin_listar_credenciais_v2.sql` — documental, não reaplicar automaticamente.
- **ACH-16 (herdado, P3)** confirmado pela matriz: RPCs admin expostas a anon com autenticação interna (superfície de brute-force; rate-limit de plataforma não auditável daqui).

**Trabalho futuro declarado (não executado):** leitura integral das mutações inline restantes (ex.: `aprovar_solicitacao_cadastro`, `recusar_solicitacao_cadastro` — validação inline detectada por marcador); teste de penetração em staging; verificação de rate-limit de plataforma.

## 4. Investigação da migration ausente (item 5, sem modificar o banco)

- Produção: `supabase_migrations.schema_migrations` registra **86 migrations** (`20260912020439` … `20261207164922`).
- Repositório main: `supabase/migrations/` **vazio** (0 arquivos versionados).
- Histórico git (`--all`): apenas 2 commits tocaram a pasta — `f9878de` (`20261020140000_add_conferencias_fk_indexes.sql`) e `063f7fa` (`20261020141000_atomic_inventory_import.sql`), **ambos apenas na branch `origin/audit-corrections-20261020` (PR #47, não mesclada)**. As versões desses 2 arquivos **não constam** nas 86 migrations de produção → nunca foram aplicadas (ou foram aplicadas sob outra versão; indeterminável sem os arquivos).
- Busca no GitHub (código, todos os repositórios KozeiroKodak): `20261207164922` e `pmobile_rastreio_diagnosticar_linha_invalida` → encontrados **somente** em `docs/PROJECT_STATUS.txt`. Nenhuma cópia dos arquivos de migration em repositório indexado.
- Máquina local: nenhum diretório `supabase/migrations` em `/home/pmobile` (profundidade 5).
- **Conclusão:** as 86 migrations de produção não estão versionadas em nenhum local acessível; a única trilha no git são 2 arquivos órfãos da PR #47 para versões não aplicadas. **ACH-05 reforçado com evidência precisa.** Recomendação (futura, com autorização): baseline documentado em `supabase/migrations/` a partir do estado registrado + adoção obrigatória de migrations versionadas; reconciliação da PR #47 (incluindo a decisão sobre esses 2 arquivos).

## 5. Correções documentais, governança e testes (itens 6 e 8)

Entregues nesta branch documental (`docs/governanca-producao-02`):

1. `docs/governance/` — 5 documentos restaurados (seção 2).
2. `docs/auditoria/FUNCOES_SECURITY_DEFINER_MATRIZ_2026-12-17.md` — matriz individual 119 funções.
3. `docs/PROJECT_STATUS.txt` — atualização: §2 (SHA/OTA atuais), correção da seção "20." duplicada (renumerada 20.1), status das PRs #88/#98/#100, nova §24 (Produção 01/02).
4. `README.md` — criado (ACH-09).
5. `ota/release-notes.md` — corrigido: registrava incorretamente a feature 0.0.446 como se fosse a 0.0.453 (ACH-03); agora traz o changelog real 0.0.447–0.0.453 reconstruído do histórico git + instrução de atualização no próximo publish oficial.
6. Este relatório.

**Matriz P0–P3 consolidada (atualizada):**

| Sev | Achados | Status |
|---|---|---|
| P0 | — | nenhum identificado |
| P1 | ACH-01 (push direto em main bypassa gate PIM → OTA automática; sem ruleset) | documentado; remediação = ação do proprietário (ruleset não autorizado nesta missão) |
| P2 | ACH-03 (notas OTA) · ACH-04 (divergência nativa 1.08/127 vs 1.07/126) · ACH-05 (migrations não versionadas) · ACH-06 (PROJECT_STATUS defasado/duplicado) · ACH-07 (48 scripts síncronos) | ACH-03 e ACH-06 **corrigidos nesta missão**; ACH-04/05/07 preparados/recomendados (OTA nativa e migrations exigem autorização; ACH-07 é evolução funcional futura) |
| P3 | ACH-08 (package.json) · ACH-09 (README) · ACH-10 (SheetJS vendored/--no-audit) · ACH-11 (drift comentário↔código) · ACH-12 (paridade www manual) · ACH-13 (docs governança) · ACH-14 (conflito PIM↔Eleanor) · ACH-15 (demo-data rmexpress) · ACH-16 (RPCs admin anon) · ACH-17 (índice pmobile_local_materiais) · ACH-18 (sonda 1 arg) · ACH-19 (ACL private PUBLIC) · ACH-20 (v2 sem referência) | ACH-09 e ACH-13 **corrigidos nesta missão**; ACH-08/16/17/18/19/20 **preparados** em branch dedicada (não aplicados); ACH-10/11/12/14/15 recomendados/backlog |

## 6. Branch de preparo funcional/SQL (item 7 — sem aplicar em produção)

Branch `fix/remediacao-producao-02` (PR draft, **não mesclada**), contendo:

- `sql/preparados/20261217_pmobile_local_materiais_indices.sql` — índices `codigo`/`descricao` (ACH-17), colunas confirmadas ao vivo; **NÃO APLICADO**; requer autorização + `EXPLAIN ANALYZE`/staging.
- `sql/preparados/20261217_hardening_exposicao_rpc.sql` — REVOKE de `private.pmobile_validar_usuario` do PUBLIC/anon/authenticated (ACH-19) e avaliação de revogação do overload 1-arg (ACH-18, com nota: fluxo primeiro-acesso deve ser confirmado antes); **NÃO APLICADO**.
- `sql/pmobile_admin_listar_credenciais_v2.sql` — referência documental recuperada do produção (ACH-20); não reaplicar automaticamente.
- `tests/governanca-producao-02.test.cjs` — testes de segurança **não destrutivos** (somente leitura do repositório): ausência de service_role/JWT em arquivos de cliente; existência dos 5 documentos de governança; manifesto OTA válido (semver + SHA-256 64 hex + sizeBytes); `.gitignore` bloqueia keystore/apk/google-services; nenhum `*.jks`/`*.keystore` versionado; `package.json.main` existente; PROJECT_STATUS sem números de seção duplicados.
- `package.json` — metadados corrigidos (ACH-08): `main` → `script.js` (arquivo existente), descrição real, homepage.

## 7. Bloqueios e pendências

- **Sem bloqueios nesta missão.** B1/B2 (credenciais) já resolvidos pelo supervisor e revalidados no início (gh exit 0; supabase projects list exit 0, `rxyvllbebtgbfbqoimwe` ACTIVE_HEALTHY).
- Pendências que exigem autorização do proprietário:
  1. Ruleset em `main` exigindo PR + check `integridade` (ACH-01, P1).
  2. Merge da PR draft de preparo (tests + SQL prepared) após revisão.
  3. OTA nativa 1.08/127 ou decisão registrada (ACH-04).
  4. Baseline de migrations versionadas + reconciliação da PR #47 (ACH-05).
  5. Próximo publish OTA oficial consumirá o `release-notes.md` corrigido.
- Validação física em dispositivo Android permanece pendente (B4 da Produção 01).

## 8. Evidências reproducíveis

```
gh pr view 102 ... --jq mergeable/mergeStateStatus/checks   # MERGEABLE/CLEAN/integridade SUCCESS
gh pr merge 102 --merge                                     # MERGED c9533ea (2026-12-17T03:05:17Z)
git ls-remote origin main                                   # c9533ea...
supabase db query (read-only): pg_proc 119 definer, search_path 119/119, owners postgres
supabase db query (read-only): pg_policies 7; pg_class 26/26 RLS; schema_migrations 86 versões
git log --all -- supabase/migrations/*                      # f9878de, 063f7fa (branch PR #47)
gh search code '20261207164922 user:KozeiroKodak'           # só docs/PROJECT_STATUS.txt
find /home/pmobile -maxdepth 5 -type d -name migrations -path '*supabase*'   # vazio
npm test (SHA f185aa02, Produção 01)                        # 246/246
```

---
*Nenhuma alteração em banco de produção, credenciais, infraestrutura, Eleanor ou rulesets. Nenhum merge além da PR documental autorizada. Nenhuma OTA publicada. Relatório entregue com evidências por item.*
