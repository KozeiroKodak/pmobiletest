# Release Notes — PMobile OTA

> Este arquivo alimenta o manifesto oficial no publish (`ota-publish.yml`).
> **A próxima publicação deve substituir as notas abaixo pelas mudanças efetivamente publicadas
> desde a 0.0.453** — PIM regra 6: não editar manifestos manualmente; usar o fluxo oficial.
> Correção documental da Missão Produção 02 (ACH-03): este arquivo registrava incorretamente a
> feature da OTA 0.0.446 (diagnóstico de linhas inválidas no rastreio, 07/12/2026) como se fosse a
> 0.0.453. Changelog real reconstruído do histórico git (`ota-web-0.0.446..ota-web-0.0.453`).

## Mudanças publicadas nas OTAs 0.0.447–0.0.453 (07/12–15/12/2026)

- **Peças obsoletas (PR #88):** importação manual XLSX, filtros, IndexedDB próprio, sugestões de
  transferência sem movimentação, integração às três skins oficiais e acesso ADMIN no cliente.
- **Clientes — fornecedor (PR #98):** seletor pesquisável de fornecedor com snapshot preservado e
  retorno em duas etapas; busca por código/nome sem acentos.
- **Clientes — geometria (PR #100):** dropdown não estica filtros; campos de 44px; quatro colunas
  no desktop.
- **Cotações:** seleção de origem/destino e ordenação de oportunidades por cobertura.
- **Estoque:** revalidação de sessão nas operações assíncronas; separação de datas anômalas do
  estoque com idade aproximada; períodos civis de inatividade e anos bissextos; referência
  original do estoque importado.
- **Robustez Android:** botão voltar e ESC consumidos no overlay de peças antes do histórico;
  responsividade do módulo de peças alinhada aos breakpoints PMobile.
- **Segurança:** módulo de peças obsoletas restrito ao contexto administrativo autenticado.

## Estado atual (17/12/2026)

- **OTA web:** 0.0.453 (manifesto `ota/manifest.json`; SHA-256 `d238136c...`; 708.893 bytes;
  publicada em 15/12/2026; `nativeMinVersion` 1.05; `mandatory` false).
- **OTA nativa:** manifesto 1.07/126 (publicada 17/11/2026) — **diverge** do build
  `android/app/build.gradle` 1.08/127 (ACH-04; publicação da nativa pendente de autorização).
- **0.0.446 (referência):** diagnóstico exato de linhas inválidas na sincronização OneDrive
  (validação pré-RPC por linha e campo; base preservada).
