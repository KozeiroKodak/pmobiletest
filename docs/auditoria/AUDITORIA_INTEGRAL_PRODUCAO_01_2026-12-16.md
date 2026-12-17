# AUDITORIA INTEGRAL PMOBILE — MISSÃO DE PRODUÇÃO 01

- **MISSION_ID:** 453fb9f1-6590-4071-839c-0910e06dbd87 (original) · 1dfd8ef8-8256-4d9d-829c-24e6ae87cb74 (retomada RESUME_AUTHORIZED)
- **Data/hora (UTC):** 2026-12-17T02:47Z (análise inicial); complemento da retomada em 2026-12-17 ~03:10Z
- **SHA auditado:** `f185aa02bd2cca7a7d73de8cbbbf8a1e9c058145` (main, `ota: publica web 0.0.453`)
- **SHA remoto confirmado:** `git ls-remote origin main` → `f185aa02...` (idêntico ao local)
- **Branch de trabalho:** `audit/producao-01-integral-20261216` (somente documentação; nenhuma alteração de funcionalidade)
- **Repositório:** `KozeiroKodak/pmobiletest` (público; a missão grafou "KozureKodak" — registrado como engano de digitação, sem efeito)
- **Supabase de referência:** `rxyvllbebtgbfbqoimwe` (auditoria ao vivo BLOQUEADA — ver Bloqueios)
- **Auditor:** OpenCode (sessão de execução PMobile), revisor independente desta missão
- **Escala de gravidade:** P0 crítico/exploração ativa · P1 alto · P2 médio · P3 baixo

> Regra da missão respeitada: existência não foi confundida com conformidade. Cada item marcado
> "verificado" abaixo tem evidência reproduzível (comando/saída/arquivo+linha). Itens não
> verificáveis no ambiente estão marcados como "não verificado" ou "bloqueado".

---

## 1. Estado confirmado (PIM regra 1)

| Item | Estado | Evidência |
|---|---|---|
| Branch local/remota | `main` == `origin/main` | `git status -sb`; `git ls-remote` |
| SHA | `f185aa02bd2cca7a7d73de8cbbbf8a1e9c058145` | `git log -1` |
| Working tree | limpa antes da auditoria | `git status --porcelain` vazio |
| Histórico | 1.848 commits desde 2026-09-14 (`f474353` "Add files via upload"); autores: KozeiroKodak 1349, github-actions[bot] 487, Bruno Reis 11, Kodak 1 | `git rev-list --count`, `git shortlog -sn` |
| Tags | 455 no total; 453 `ota-web-*` (última `ota-web-0.0.453`); nativas `pmobile-native-125/126` | `git tag -l` |
| PRs abertas | #87 (draft, retry Maven 429 Android), #47 (auditoria antiga 20/10, 6 arquivos) | API pública GitHub |
| Branch protection / rulesets | **ausentes** (registrado também no checkpoint 00:58) | `gh api .../rulesets` → `[]` |
| Testes no SHA exato | `npm test` → **246 passaram, 0 falhas, 0 ignorados** (3,3 s) | execução local nesta missão |
| OTA web atual | 0.0.453, manifesto SHA-256 `d238136c...`, 708.893 bytes, `nativeMinVersion 1.05`, `mandatory false` | `ota/manifest.json` |
| Versões nativas | `build.gradle`: versionCode 127 / versionName "1.08"; `ota/native-manifest.json`: 126 / "1.07" (divergência — ver ACH-04) | arquivos citados |
| Capacitor | 8.5.3 (deps exatas pinadas), `appId com.pmobile.app`, `webDir www` | `package.json`, `capacitor.config.json` |

## 2. Cobertura de arquivos

Inventário: **397 arquivos versionados** (`git ls-files | wc -l`).

| Diretório | Arqs | Método de cobertura nesta missão |
|---|---|---|
| raiz (web) | 72 | Inventário 100%; varredura automática de segredos 100%; análise aprofundada de `supabase.js`, `script.js` (sentinela/boot), `rastreioimportacao.js` (worker), `package.json`, `capacitor.config.json`, `index.html` (48 scripts, viewport, inputs de importação) |
| `www/` | 107 | Paridade raiz↔www verificada por `cmp` em **todos** os `.js` compartilhados + `index.html` + `style.css` → **zero drift** |
| `android/` | 75 | `build.gradle` (applicationId, versionCode/Name, ausência de signingConfigs), `gradle.properties`, ícones/identidade validados via workflow CI; **não verificado em dispositivo/aparelho real** |
| `tests/` | 51 | Suíte completa executada (246 testes); mapeamento de nomes ↔ módulos; builders `build-*.cjs` e fixtures `.html` identificados |
| `.github/workflows` | 13 | Todos os 13 lidos/mapeados (gatilhos, permissões, gates) |
| `sql/` + `supabase/` | 12 + 3 | Conteúdo revisado (fluxo de credenciais, fotos de perfil, RPCs de referência) |
| `docs/` | 10 | Lidos (PIM, PROJECT_STATUS, AUDITORIA_ARQUITETURA 02/11, governança) |
| `rmexpress/` | 20 | `src/api.js` aprofundado; `origem.json` (integridade por hash); `package.json`; demo-data identificado |
| `dados-locais/` | 8 | 8 módulos confirmados (contrário do PROJECT_STATUS §5/PR #55), integração via 8 referências no `index.html` |
| `implementacoes/` | 18 | CSS por tela (17 refs no index.html) + `teste-b2b-imagens.mjs` (auditoria somente-leitura; reutiliza apenas chave publicável de `supabase.js`) |
| `scripts/` | 5 | Listados; `sync-www.mjs`, `sync-rmexpress.mjs`, assinatura Termux (PS1/SH), publicação OTA APK Termux |
| `ota/` | 3 | manifest.json, native-manifest.json, release-notes.md (conteúdo íntegro lido) |

**Limite declarado (PIM regra 4 — economia de contexto):** revisão linha a linha dos 397 arquivos
não foi executada integralmente nesta sessão. A cobertura é: inventário 100% + varreduras
automáticas 100% + análise aprofundada das superfícies de risco (segredos, cliente Supabase,
RPCs, OTA, CI/CD, build Android, importações) + suíte de testes completa + reconciliação com a
auditoria de arquitetura de 02/11/2026 (então 212 arquivos; hoje 397). A auditoria anterior já
tratou a remoção de código morto obsoleto com metodologia declarada; nada encontrado nesta missão
contradiz esse trabalho.

## 3. Varreduras de segurança (repositório PÚBLICO — gravidade elevada por padrão)

| Verificação | Resultado | Evidência |
|---|---|---|
| JWT/keys (`eyJ...`) versionados | **nenhum** | `git ls-files | xargs grep -lE 'eyJ[A-Za-z0-9_-]{25,}'` → vazio |
| `service_role` em código | **apenas menções em comentários de advertência** (`supabase.js:110`, `rmexpress/src/api.js:1`) e docs/testes | grep -ril |
| Chave no cliente | Somente `sb_publishable_*` (publishable key — pública por design do Supabase) | `supabase.js:115-116`, `rmexpress/src/api.js:3` |
| Keystore/assinatura no repo | **ausente**; `.gitignore` bloqueia `*.jks`, `*.keystore`, `keystore.properties`, `google-services.json`, `*service-account*.json`, `*.apk` | `.gitignore`; `ls android/app` |
| `storePassword/keyPassword/SIGNING_KEY` | **nenhum** | grep |
| Firebase | Injetado em build via secret GitHub (`FIREBASE_ANDROID_JSON_PMOBILE`), com validação de `package_name == com.pmobile.app` antes de gravar `google-services.json` | `android-main-build.yml:40-54` |
| XSS | `escaparHTML()` presente e usado para textos vindos do banco; status via `textContent` | `supabase.js:712-740, 499` |
| RPCs destrutivas | Exigem `p_usuario`+`p_credencial` verificados no banco (bcrypt/sha256), com confirmação dupla na UI | `supabase.js:1547-1570`; `sql/pmobile_credenciais_provisorias_admin.sql` |
| Allowlist de RPC no cliente rmexpress | Sim (21 operações permitidas) | `rmexpress/src/api.js:4-25` |
| APIs pagas | **nenhuma identificada no código** (GitHub API livre; Supabase; Firebase/FCM — billing é configuração do projeto Google, fora do código) | varredura + leitura |
| Groq/GPT-OSS/SSRF/roteador de provedores | **inexistentes neste repositório** (itens de outra missão, roteados por engano em 16/12) | grep global → vazio |

**Conclusão da seção:** nenhum segredo comprometido encontrado no repositório público. O modelo
de autenticação é próprio (tabela `usuarios` + RPCs `autenticar_usuario`/`criar_senha_usuario` com
hash bcrypt, tokens de uso único, `SECURITY DEFINER` com `search_path` fixo, REVOKE/GRANT
explícitos) — `sql/pmobile_credenciais_provisorias_admin.sql` e
`supabase/pmobile_fotos_perfil_credenciais.sql` revisados integralmente e conformes às práticas.
**Não verificado ao vivo:** policies RLS reais no banco de produção (bloqueio B2).

## 4. Matriz de conformidade por área

| Área | Conformidade | Base (verificado) |
|---|---|---|
| Arquitetura/modularização | **Parcial** | Monolitos web (script.js 3.285 linhas; importacao.js 2.689; dados.js 2.093; conferencias.js 2.059; rastreioimportacao.js 1.915; supabase.js 1.730; total JS raiz 25.871); mirror www íntegro; dados-locais modular (8); rmexpress modular com allowlist; auditoria 02/11 já limpou código morto |
| Duplicidades | **Conforme (mitigado)** | Duplicidade raiz↔www é por design (fallback APK); paridade 100% verificada; sync manual (`sync-www.yml` só dispatch) — risco preventivo ACH-12 |
| Código morto | **Conforme (declarado)** | Único candidato (`rastreioimportacao.worker.js`) é usado (`rastreioimportacao.js:76`); `package.json.main` aponta arquivo inexistente (ACH-08) |
| Segurança cliente | **Conforme** | Seção 3 |
| Credenciais/autenticação (banco) | **Conforme no código; não verificado ao vivo** | SQL revisado; RLS policies ao vivo bloqueado (B2) |
| Supabase migrations/RLS/índices | **Parcial (ao vivo concluído na retomada — Seção 10)** | 26/26 tabelas RLS=true revalidado ao vivo; 7 políticas (4 tabelas nucleares); 111/111 SECURITY DEFINER com search_path fixo; 11/11 funções documentadas presentes; top migration `20261207164922` existe no banco sem arquivo no repo (ACH-05); policies individuais e auditoria RPC a RPC não executadas (futura) |
| Responsividade/navegação | **Parcial** | `viewport` presente; testes de layout mobile (modelo9-mobile-layout, home-android-scroll, inicio-skins-regressao); identidade monocromática validada em CI; **não verificado em dispositivo real** |
| Identidade visual | **Conforme** | CI valida ícone monocromático fixo + logo CBA interno (`android-main-build.yml:57-70`); testes `cba-theme`, `inicio-skins-regressao`, `tema-cobertura-global` |
| Desempenho | **Não conforme (menor)** | 48 `<script>` síncronos sem defer/async; 25,8k linhas JS na carga inicial (ACH-07) |
| Tratamento de erros | **Conforme (amostra)** | try/catch + status semântico em supabase.js; timeout AbortController 20 s no rmexpress; ping de conectividade com timeout 3 s |
| Importação de planilhas | **Conforme (amostra)** | aceita `.xlsx/.xls/.xlsm/.xlsb/.csv`; validação pré-RPC de rastreio com diagnóstico por linha (OTA 0.0.446+, testes `rastreio-sync-diagnostico`, `rastreio-linhas-moveis`); SheetJS vendored (ACH-10) |
| Testes/regressão | **Conforme** | 246 testes, 51 arquivos, suíte verde no SHA auditado; 4 workflows de teste por feature + preflight OTA com suíte completa |
| CI/CD e quality gates | **Parcial** | Gate PIM existe mas **só em PR** (ACH-01); preflight OTA roda `node --test tests/*.test.cjs` + sentinelas + validação de manifest; `npm ci --no-audit` (sem auditoria de dependências em CI — ACH-10) |
| OTA/versionamento/integridade/rollback | **Parcial** | 453 tags web coerentes; manifesto com SHA-256/tamanho; rollback documentado (reverter, não reset — PIM); **notas de release defasadas (ACH-03)** e manifest nativo 1 versão atrás (ACH-04) |
| Assinatura Android | **Conforme (processo manual)** | Sem signingConfigs no repo; assinatura manual no Termux via `scripts/assinar-*-termux.sh`; `signingCertSha256` no manifest nativo permite verificação pelo cliente; `validate-native-ota.yml` valida o script de publicação |
| Documentação/governança | **Não conforme (parcial)** | PROJECT_STATUS defasado + seção "20." duplicada (ACH-06); sem README (ACH-09); MTP/QUALITY_GATE/TOKEN_ECONOMY/RECOVERY/MISSION_PROTOCOL inexistentes (ACH-13); Firebase não documentado no PROJECT_STATUS |
| Conformidade PIM | **Parcial** | Reserva via PR draft impossível nesta missão (B1); gate de sobreposição verificado manualmente (docs/auditoria/ sem colisão com #47/#87); PIM.md admite que proteção total depende de ruleset (ACH-01) |

## 5. Problemas encontrados (arquivo, evidência, causa raiz, impacto, correção, testes)

### ACH-01 — P1 — Push direto em main bypassa o gate PIM e publica OTA automaticamente
- **Arquivo/localização:** `.github/workflows/pim-global.yml` (gatilho `on: pull_request` apenas); `.github/workflows/ota-publish.yml` (gatilhos `push: main` com paths html/css/js + `schedule: cron '*/5 * * * *'` + dispatch); ausência de branch protection/rulesets.
- **Evidência:** gatilhos lidos nos workflows; `gh api rulesets` → `[]`; checkpoint 00:58 confirma proteção ausente.
- **Causa raiz:** gate de integridade PIM acoplado a PRs, mas o fluxo aceita push direto em main (única conta com admin), e a publicação OTA é automática sobre a main.
- **Impacto:** alterações sem revisão independente podem chegar à OTA de produção; contraria a intenção declarada do próprio PIM.md ("proteção obrigatória depende de ruleset/branch protection e da integração do gate no pipeline").
- **Correção proposta:** (1) ruleset em `main` exigindo PR + check `integridade`; (2) manter `ota-publish` porém conditioned a SHA com gate aprovado; (3) opcional: mover cron para intervalo maior (288 execuções/dia, quase todas no-op).
- **Testes necessários:** PR simulada deve disparar `pim-global`; push direto deve ser recusado; OTA só publica com gate verde.
- **Observação:** ação de configuração do GitHub (fora do código) — requer autorização do proprietário.

### ACH-02 — (bloqueio B2, tratado na seção 7) — RLS/policies não revalidados ao vivo
Tratado como bloqueio de credencial, não como não-conformidade de código.

### ACH-03 — P2 — Notas de release da OTA defasadas desde ~0.0.446
- **Arquivo:** `ota/release-notes.md` e `ota/manifest.json` (`releaseNotes`).
- **Evidência:** manifesto `webVersion 0.0.453`, `publishedAt 2026-12-15T20:05:51Z`, mas o texto descreve "diagnóstico exato de linhas inválidas na sincronização OneDrive" — funcionalidade da OTA **0.0.446** (PROJECT_STATUS §20, 07/12/2026). Entre 0.0.447 e 0.0.453 entraram peças obsoletas, seletor de fornecedor pesquisável (#98) e correção de geometria (#100) — ausentes das notas.
- **Causa raiz:** `release-notes.md` não é atualizado a cada ciclo de publicação (o manifest copia o arquivo no publish).
- **Impacto:** changelog incorreto para usuários/admins; enfraquece rastreabilidade e rollback informado.
- **Correção proposta:** atualizar `release-notes.md` **antes** do próximo publish oficial (PIM regra 6: nunca editar manifestos manualmente; o manifest é regenerado pelo fluxo oficial).
- **Testes:** `tests/ota.test.cjs`, `tests/native-ota-publish.test.cjs` + verificação pós-publicação do manifest.

### ACH-04 — P2 — Divergência de versão nativa: build 1.08/127 vs OTA nativa 1.07/126
- **Arquivo:** `android/app/build.gradle` (versionCode 127, versionName "1.08") vs `ota/native-manifest.json` (126/"1.07", publicado 2026-11-17).
- **Evidência:** conteúdo dos dois arquivos; tags `pmobile-native-125/126` existem, `pmobile-native-127` não.
- **Causa raiz:** APK 1.08 (ícone monocromático) foi compilado/referenciado, mas a OTA nativa não foi publicada (ou o manifesto não foi atualizado pelo fluxo oficial).
- **Impacto:** camada nativa do OTA um release atrás do código; PROJECT_STATUS afirma "APK principal 1.08 é a referência" sem OTA nativa correspondente.
- **Correção proposta:** quando autorizado, publicar OTA nativa 1.08/127 pelo fluxo oficial (`scripts/publicar-ota-apk-termux.sh` + `signingCertSha256`), ou registrar a decisão de não publicar.
- **Testes:** `validate-native-ota.yml` + verificação em dispositivo (pendente desde PROJECT_STATUS §21).

### ACH-05 — P2 — Migrations de schema não versionadas no repositório
- **Arquivo:** `supabase/` (apenas 3 SQL avulsos; `supabase/migrations/` **não existe** — 0 arquivos versionados).
- **Evidência:** `git ls-files 'supabase/migrations/*'` → vazio; PROJECT_STATUS §20 registra "migration 20261207164922" aplicada na produção; `sql/` contém 12 scripts de referência (um com sufixo `_bkp`). **Retomada (ao vivo):** `supabase_migrations.schema_migrations` em produção tem top `20261207164922, 20261130181110, 20261130162633` — a migration citada existe no banco, mas nenhum arquivo correspondente está versionado no repositório: drift repo↔produção confirmado com precisão.
- **Causa raiz:** mudanças de schema são aplicadas diretamente no Supabase de produção, sem arquivos de migration versionados.
- **Impacto:** sem histórico reproduzível de schema, sem rollback por migration, risco de drift produção↔repositório; contraria a regra própria do PROJECT_STATUS ("mudanças de schema devem ser aditivas/migradas com rollback e teste").
- **Correção proposta:** adotar `supabase/migrations/` versionadas (ferramenta CLI já disponível via wrapper), iniciando pelo estado atual como baseline; não reexecutar nothing.
- **Testes:** `supabase migration list` contra produção + teste de drift em CI (futuro).

### ACH-06 — P2 — PROJECT_STATUS.txt defasado, com seção duplicada e lacunas
- **Arquivo:** `docs/PROJECT_STATUS.txt`.
- **Evidência:** §2 afirma "último commit observado em main: ed718f8 (01/12)" e "última OTA 0.0.445" — reais: `f185aa02` (15/12) e OTA 0.0.453; **duas seções numeradas "20."** (linhas 302 e 321, títulos idênticos, conteúdo sobreposto); §21–23 listam PRs #88/#98/#100 como pendentes although já mescladas (merges `d034b63`, `24fe84e` no histórico); integração Firebase (push) não documentada.
- **Causa raiz:** atualizações appended sem reconciliação numeracional/consolidada.
- **Impacto:** o arquivo se declara "fonte de continuidade sem dependência dos chats"; registros imprecisos violam a própria regra §19.
- **Correção proposta:** atualização documental via reserva PIM (sem sobreposição com PRs abertas — verificada: #47 e #87 não tocam `docs/`).
- **Testes:** revisão humana do diff.

### ACH-07 — P2 — Carga web: 48 scripts síncronos, sem defer/async, 25,8k linhas JS
- **Arquivo:** `index.html` (48 `<script>`, 0 com defer/async); monolitos citados na seção 4.
- **Evidência:** `grep -c '<script' index.html` → 48; contagem de `defer` → 0; `wc -l` por arquivo.
- **Causa raiz:** crescimento incremental sem estratégia de carregamento modular.
- **Impacto:** primeiro paint bloqueado em Android de entrada; maior consumo de memória no WebView; risco de regressão em toda alteração global.
- **Correção proposta (futura, requer autorização — não é correção documental):** defer/loading seletivo e modularização gradual (PROJECT_STATUS §15 já recomenda evolução gradual, não reescrita).
- **Testes:** `arquitetura-atual.test.cjs`, `inicio-modelo9.test.cjs`, regressão visual das 3 skins + medição em dispositivo.

### ACH-08 — P3 — Metadados quebrados em package.json
- **Arquivo:** `package.json`.
- **Evidência:** `main: "bancoimportacao.js"` → arquivo **não existe**; `version: "1.0.0"` (APK real 1.08; OTA web 0.0.453); `description: "//.///"`; `homepage` aponta para README inexistente; sem scripts de lint/format.
- **Causa raiz:** metadados nunca revisados (o pacote é apenas contêiner do Capacitor).
- **Impacto:** baixo (ferramental), mas induz erro em ferramentas/futures automações.
- **Correção proposta:** corrigir metadados (documental, sem impacto funcional; pode subir via OTA web comum).
- **Testes:** `npm test` inalterado (246).

### ACH-09 — P3 — Ausência de README.md na raiz
- **Evidência:** `git ls-files | grep -ic readme` → 0; repositório público sem página inicial documentada.
- **Correção proposta:** README curto (propósito, estrutura, como rodar testes, governança) — documental.

### ACH-10 — P3 — Cadeia de suprimentos: SheetJS vendored sem proveniência; `npm ci --no-audit` em CI
- **Arquivo:** `xlsx.full.min.js` (build minificado vendored; string de versão observada "1.15.0" — divergente do versionamento público SheetJS CE, requer confirmação upstream); workflows usam `--no-audit`.
- **Impacto:** baixo (execução local no dispositivo, sem build de dependências npm além do Capacitor pinado); porém sem rastreabilidade de origem/integridade da lib.
- **Correção proposta:** registrar origem/version exata do SheetJS em docs; opcional: habilitar `npm audit` em workflow semanal (não bloqueante).

### ACH-11 — P3 — Drift comentário↔código e verbosidade
- **Arquivo:** `supabase.js` (1.730 linhas, blocos de comentário desproporcionais; `mostrarErrosSupabase` documenta "painel de problemas" mas o código atual apenas registra em console e sinaliza status — painel não é mais criado).
- **Impacto:** manutenção/leitura por agentes e humanos; risco de decisões baseadas em comentário obsoleto.
- **Correção proposta:** reconciliar comentários na próxima intervenção documental no arquivo (sem mudança funcional).

### ACH-12 — P3 — Paridade www depende de disciplina manual
- **Arquivo:** `.github/workflows/sync-www.yml` (apenas `workflow_dispatch`).
- **Evidência:** paridade atual 100% verificada (cmp), mas não há CI que falhe quando raiz↔www divergir.
- **Correção proposta:** teste de paridade em CI (futuro, aditivo).

### ACH-13 — P3 — Documentos de governança citados, inexistentes
- **Evidência:** `MTP.md`, `QUALITY_GATE.md`, `TOKEN_ECONOMY.md`, `RECOVERY.md`, `MISSION_PROTOCOL.md` não existem no workspace nem no repositório (verificado por glob/grep em 16/12 e reconfirmado nesta missão); o papel de gate é cumprido por `pim-global.yml` + preflight da OTA. **Retomada:** `git log --all --diff-filter=ADM` por esses padrões → vazio em todos os refs locais: nunca existiram no histórico do repositório.
- **Correção proposta:** formalizá-los localmente ou declarar PIM + workflows como fonte canônica (evitar citações órfãs em missões).

### ACH-14 — P3 — Conflito documental PIM global ↔ governança PMobile
- **Arquivo:** `AGENTS.md` (repositório) menciona sincronização com `KozeiroKodak/Eleanor`; o `AGENTS.md` do workspace veta acesso a Eleanor.
- **Resolução aplicada:** prevalece a regra local mais restritiva (o próprio AGENTS.md do repo determina "Siga também as regras locais mais restritivas"). Registrado para evitar execução indevida de sync cross-projeto.

### ACH-15 — P3 — rmexpress carrega demo-data/demo-store no bundle
- **Arquivo:** `rmexpress/src/demo-data.js`, `demo-store.js` (sincronizados de `pmentregas` v0.0.12 com hash por arquivo em `origem.json`).
- **Impacto:** potencial peso/superfície; gating por `modos.js` não verificado a fundo (fora do escopo core; correções devem ir a montante, não locais).
- **Correção proposta:** em auditoria futura do rmexpress, confirmar gating de demo; mantê-lo como mirror íntegro.

## 6. Pontos de conformidade verificados (destaques positivos)

1. Suíte de testes verde no SHA auditado: **246/246** (`node --test`).
2. Zero segredos versionados em repositório público (seção 3); `.gitignore` correto; Firebase via secret com validação de package.
3. Mirror raiz↔www **100% íntegro** (JS/HTML/CSS, `cmp`).
4. Preflight da OTA ejecuta suíte completa + sentinelas (`PMOBILE_OK`) + validação de manifest (semver, SHA-256, tamanho).
5. Modelo de credenciais no banco com hash/tokens de uso único, `search_path` fixo em `SECURITY DEFINER`, REVOKE/GRANT explícitos; operação destrutiva (`limpar_materiais`) exige credencial verificada + confirmação dupla.
6. Allowlist de RPC + validações de entrada (UUID, limites, timeout) no cliente rmexpress.
7. Integridade do rmexpress por SHA-256 por arquivo (`origem.json`).
8. Identidade visual monocromática CBA/PMOBILE protegida em CI e em testes de regressão.
9. 453 tags `ota-web-*` coerentes com o versionamento web; rollback por revert documentado no PIM.
10. Diagnóstico de importação de rastreio com validação pré-RPC por linha (evidência: testes + PROJECT_STATUS §20).

## 7. Bloqueios (informados, não contornados)

- **B1 — Credencial GitHub inválida — RESOLVIDA na retomada (17/12):** supervisor reavaliou GitHub/keyrings/DBus (testes interativos e não interativos via systemd). Verificação direta desta sessão: `gh api user --jq .login` → `KozeiroKodak` (exit 0). Push da branch e PR draft passaram a ser executáveis e foram executados (Seção 10.5). Nenhuma credencial foi alterada por esta missão.
- **B2 — Credencial Supabase indisponível — RESOLVIDA na retomada (17/12):** `~/.local/bin/supabase-pmobile projects list` → exit 0; projeto `rxyvllbebtgbfbqoimwe` confirmado `ACTIVE_HEALTHY` (us-east-1, Postgres 17.6.1.166). Auditoria ao vivo concluída (Seção 10.2). **Nota de isolamento:** o comando lista todos os projetos da conta e expôs na saída metadados de um projeto IA; nenhum detalhe foi reproduzido neste relatório e nenhuma operação foi dirigida a outro projeto. *Nenhuma credencial foi criada ou alterada em nenhum momento.*
- **B3 — Documentos de governança ausentes** (ACH-13): conformidade avaliada contra PIM/AGENTS/workflows existentes.
- **B4 — Verificação em dispositivo Android impossível neste ambiente:** validações físicas (Peças Obsoletas, skins, OTA nativa 1.08) permanecem pendentes conforme PROJECT_STATUS §21.

## 8. Plano de remediação incremental via OTA (ordem proposta)

Somente itens documentais/sem impacto funcional podem seguir por OTA web oficial; os demais exigem autorização específica.

| Fase | Itens | Via | Requer autorização |
|---|---|---|---|
| 1 | ACH-03 (release-notes.md) + ACH-08 (package.json) + ACH-09 (README.md) | OTA web oficial no próximo publish (nunca editar manifestos manualmente) | Sim — publish |
| 2 | ACH-06 (PROJECT_STATUS consolidado) + ACH-11 (comentários de supabase.js) | PR com reserva PIM (sem sobreposição com #47/#87) + gate `integridade` | Sim — PR/merge |
| 3 | ACH-01 (ruleset + gate no pipeline) | Configuração GitHub (fora do repo) | Sim — proprietário |
| 4 | ACH-05 (migrations versionadas, baseline) + ACH-04 (OTA nativa 1.08 ou decisão registrada) | Processo Supabase/OTA oficial | Sim |
| 5 | ACH-07 (defer/modularização), ACH-10/12/13/14/15 | Backlog (evolução gradual, sem reescrita — PROJECT_STATUS §15) | Sim |

## 9. Evidências reproducíveis (comandos-chave)

```
git ls-remote origin main                          # f185aa02... (remoto == local)
npm test                                           # 246 pass / 0 fail (SHA f185aa02)
git ls-files | wc -l                               # 397
git ls-files | xargs grep -lE 'eyJ...'             # vazio (sem JWT)
git ls-files | xargs grep -ril 'service_role'      # só comentários/docs/testes
cmp -s index.html www/index.html                   # OK (parity html/css/js total)
grep -c '<script' index.html                       # 48 (0 defer/async)
gh api repos/KozeiroKodak/pmobiletest/rulesets     # [] (sem rulesets)
gh auth status                                     # token hosts.yml inválido (B1)
secret-tool lookup service supabase account pmobile; echo $?   # exit 1, 0 bytes (B2)
gh api .../pulls/47/files, .../pulls/87/files      # sem paths em docs/ (sem colisão PIM)
```

---

## 10. Complemento — Retomada `1dfd8ef8` (2026-12-17, RESUME_AUTHORIZED)

### 10.1 Credenciais (B1/B2 resolvidos; nada alterado por esta missão)

- **B1:** `gh api user --jq .login` → `KozeiroKodak` (exit 0).
- **B2:** `~/.local/bin/supabase-pmobile projects list` → exit 0; `rxyvllbebtgbfbqoimwe` `ACTIVE_HEALTHY`, us-east-1, Postgres 17.6.1.166, criado 2026-09-08.
- **Isolamento:** `projects list` retorna todos os projetos da conta (metadados de um projeto IA visíveis na saída bruta); nenhuma operação foi dirigida a outro projeto e nenhum detalhe é reproduzido aqui.

### 10.2 Supabase produção — auditoria ao vivo (somente leitura, wrapper oficial, projeto restrito)

| Item | Resultado | Evidência |
|---|---|---|
| Tabelas public | **26** (idêntico ao PROJECT_STATUS §6) | `pg_class` (read-only) |
| RLS | **26/26 ativas** | idem |
| Policies | **7 no total**: `conferencias` 2, `contagens_manuais` 2, `materiais` 1, `materiais_importacao_temporaria` 2; as outras 22 tabelas têm RLS ativo com 0 policies — arquitetura fail-closed, acesso efetivo via RPCs `SECURITY DEFINER` | `pg_policies` |
| Funções public | 147; **111 `SECURITY DEFINER`; 0 sem `search_path` fixo** | `pg_proc` (filtro `proconfig`) |
| SQL documentado ↔ produção | **11/11 funções presentes** (9 distintas em public; `pmobile_foto_credencial_id` e `pmobile_local_autorizar` no schema `private` — por design; falso alarme inicial de drift resolvido) | `pg_proc` + grep local |
| Migrations | Top: `20261207164922, 20261130181110, 20261130162633`; a migration de 07/12 citada no PROJECT_STATUS **existe no banco e não tem arquivo no repo** (reforça ACH-05) | `supabase_migrations.schema_migrations` |
| Índices (núcleo) | materiais 10, rastreios 9, contagens_manuais 8, conferencias 6, rmexpress_entregas 4, usuarios 2, pmobile_local_conferencias 2, **pmobile_local_materiais 1** (→ ACH-17) | `pg_indexes` |

**Não verificado (declarado):** correção das 7 policies individualmente e auditoria RPC a RPC das 111 funções `SECURITY DEFINER` — trabalho futuro, coerente com PROJECT_STATUS §16 ("RLS habilitado não prova sozinho que as policies estão corretas").

### 10.3 Novos achados

- **ACH-16 — P3 — RPCs administrativas com autenticação interna expostas a `anon`/`authenticated`:** `pmobile_admin_listar_credenciais` e `pmobile_admin_gerar_credenciais` têm `GRANT EXECUTE` a anon/authenticated (by design: credencial admin verificada dentro da função via bcrypt). Impacto: superfície de brute-force de credenciais no nível de RPC; rate-limit não visível no SQL (limites de plataforma Supabase não auditáveis daqui). Correção proposta: confirmar/ativar rate-limit de plataforma e avaliar REVOKE mais estrito. Testes: teste de penetração em staging (nunca em produção).
- **ACH-17 — P3 — `pmobile_local_materiais` com apenas 1 índice (PK):** filtros por código/descrição no catálogo local podem degradar com volume. Correção proposta (futura, aditiva): índices `codigo`/`descricao` após medição real de volume. Testes: `EXPLAIN ANALYZE` + testes existentes de Dados locais.

### 10.4 Varredura aprofundada de duplicidades e código morto (complementa Seção 2)

- **Duplicidade por SHA-1:** 4 grupos idênticos fora do espelho www — todos pares legítimos de assets Android (`pmobile_launcher.xml`×round, `ic_launcher.xml`×round, `splash.png` entre densidades). **Nenhuma duplicidade de código além do espelho projetado.**
- **JS órfão:** **0** — todo arquivo JS versionado fora de www/tests/scripts é referenciado em ao menos um outro arquivo do repositório (metodologia: grep do basename em arquivos versionados, excluindo o próprio e o espelho; candidatos ambíguos já validados manualmente, ex. `rastreioimportacao.worker.js` instanciado em `rastreioimportacao.js:76`).
- **Documentos de governança:** `git log --all --diff-filter=ADM` por MTP/QUALITY_GATE/TOKEN_ECONOMY/RECOVERY/MISSION_PROTOCOL → vazio em todos os refs locais (fecha a evidência do ACH-13).

### 10.5 Publicação das evidências (autorizada na retomada)

- Branch `audit/producao-01-integral-20261216` publicada em `origin` (push após resolução do B1).
- **PR draft** aberto para reserva PIM (agente, base `main`, SHA e caminhos: somente `docs/auditoria/`). **Sem merge, sem publicação de OTA.**
- Gate `pim-global` (`integridade`) dispara em PR; resultado do check no SHA do head registrado no checkpoint da sessão.

---
*Relatório gerado pela auditoria Produção 01, concluída com a retomada 1dfd8ef8 (RESUME_AUTHORIZED). Nenhuma funcionalidade, schema, merge ou OTA foi alterado. Nenhuma credencial foi criada ou alterada. Achados totais: 1×P1, 6×P2, 10×P3.*
