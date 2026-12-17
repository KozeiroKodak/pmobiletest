# PMobile

Aplicativo de inventário, conferência e logística da CBA DIESEL LOGÍSTICA — web + Android (Capacitor) + Supabase.

## Visão geral

- **Repositório:** `KozeiroKodak/pmobiletest` (branch `main`).
- **Web:** HTML/CSS/JS na raiz; `www/` é o espelho empacotado no APK (`capacitor.config.json` → `webDir: www`). A paridade raiz↔www deve ser mantida (`npm run sync:android`).
- **Android:** `android/` (Capacitor 8.5.3; `com.pmobile.app`; principal 1.08/versionCode 127). APK do CI é compilado para assinatura no Termux; ícone monocromático PMOBILE é identidade aprovada.
- **Supabase:** projeto `rxyvllbebtgbfbqoimwe` — fonte central; IndexedDB/offline é continuidade, não fonte soberana. Cliente usa apenas publishable key; RPCs destrutivas exigem credencial verificada no banco.
- **OTA:** fluxo oficial via `.github/workflows/ota-publish.yml` (preflight com suíte completa de testes + manifesto com SHA-256). **Não editar manifestos manualmente.** Web para HTML/CSS/JS; APK apenas para mudança nativa.

## Como rodar os testes

```bash
npm test              # node --test — suíte completa (tests/*.test.cjs)
npm run sync:android  # sincroniza fontes raiz → www/ (scripts/sync-www.mjs)
```

## Governança

- `AGENTS.md` — PIM global v1 (regras de integridade multiagente).
- `docs/PIM.md` — protocolo de integridade.
- `docs/governance/` — `MTP.md`, `QUALITY_GATE.md`, `TOKEN_ECONOMY.md`, `RECOVERY.md`, `MISSION_PROTOCOL.md` e registro de escopo.
- `docs/PROJECT_STATUS.txt` — registro mestre vivo (continuidade independente de chats).
- `docs/auditoria/` — relatórios das auditorias Produção 01/02 e matriz de funções `SECURITY DEFINER`.

## Regras importantes

- Sem escrita em produção, merge ou publicação de OTA sem autorização aplicável.
- Rollback por revert; nunca reset destrutivo.
- Não expor credenciais; não versionar segredos (ver `.gitignore`).
- A planilha empresarial permanece no Excel instalado no PC da empresa (restrição do proprietário).
- Mudanças visuais globais exigem regressão nas três skins (Monocromático padrão, Ciano, outra skin ADMIN).

## Módulos principais

Estoque e conferência (materiais, conferencias, contagens manuais) · Dados locais (8 módulos isolados) · Clientes/financeiro (ranking, NFs, valores totais) · Cotações (histórico, importações) · Rastreio/entregas (OneDrive/Excel, diagnóstico de linhas) · Importação NF · RM Express (mirror com hash de integridade) · Peças obsoletas · Tema global (3 skins) · Perfil (foto/fundo) · OTA web + nativa.
