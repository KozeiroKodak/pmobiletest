# Peças Obsoletas — reserva PIM

Agente: ChatGPT. Base main: 4d5a13cebecdd6b059075d2c0d763f0ba6f4777a.
Escopo aprovado: tela independente, importação manual XLSX, pesquisa, filtro por filial e período de inatividade em meses/anos, sem classificação automática. Layout aprovado com indicadores, estoque, transferências sugeridas, giro, importação e relatórios. Nenhuma movimentação automática. Preservar base anterior em falhas.
Arquivos previstos: pecas-obsoletas.js/css, espelhos www, testes próprios e integração mínima de navegação após verificar conflitos. Não alterar dados ou regras existentes. OTA oficial após gates e revisão. PRs #47 e #87 têm prioridade.
Estado: implementação em draft PR #88; PIM global e validação de dados locais aprovados no SHA 62ec733daa7cfb0d36fe29def37bc2d7007f52fd. Sem merge ou OTA.

## Implementação e limites
- Importação manual da aba ESTOQUE DETALHADO; filtros por filial, código, referência, descrição e período (calendário civil pela referência da planilha; média mensal se ausente).
- IndexedDB exclusivo, substituição transacional após validação; sem sincronização Supabase ou alterações em tabelas existentes.
- Acesso pelo hub Configurações, iframe de mesma origem, sessão ADMIN exigida no cliente. Não constitui autorização de servidor.
- Skins mono/cyan/cba via última configuração confirmada localmente.
- Transferências são sugestões baseadas em consumo anual de outra filial, sem movimentação automática.
- Testes de núcleo e paridade adicionados. Testes reais Android, revisão independente, fidelidade visual e publicação ainda pendentes.
- Evidências CI: https://github.com/KozeiroKodak/pmobiletest/actions/runs/49604792162 e https://github.com/KozeiroKodak/pmobiletest/actions/runs/49604791992.


## Revisão posterior
- beaf467: períodos civis e anos bissextos; ambos os gates aprovados.
- b774966: referência extraída de ESTOQUE RESUMO.
- 0449f93: opção Data inválida aprovada pelo usuário; limite provisório de 100 anos, observação de idade aproximada calculada, sem alterar a planilha. PIM aprovado; segundo gate pendente na consulta.
- Validação física Android e revisão independente continuam pendentes.

## Reserva visual — ChatGPT
Base 27f0d7a8495e362b24b09b4b91654e1516f179fe. Escopo: pecas-obsoletas.html/css/ui.js e espelhos www, testes visuais. Sem alterar núcleo, dados, autenticação ou CSS global. Usuário confirmou funcionamento Android da PR88 e aprovou integração visual.

## BugHunter — navegação
Reserva ChatGPT, base 775ad31bd7d9771a54b6b2be0a2bbd6dbfb12d33. Escopo script.js, pecas-obsoletas-ui.js, espelhos www e teste de regressão. Voltar Android e ESC devem fechar somente overlay.

Escopo adicional autorizado: responsividade CSS isolada, breakpoints 360/380/480/700/1024, largura desktop 1280, resultados em duas colunas. Validação visual física pendente.

## Transferências por filial
Reserva ChatGPT, base 1f7214d7a1123688fdfe57804cc4c7ccc6f213ff. Escopo módulo peças HTML/CSS/JS, espelhos e testes. Origem/destino independentes, cobertura indicativa, sem movimentação automática.

## Filtro fornecedor
Reserva ChatGPT, base 91fe9e332b5aa2836540aadd39deced6610d6a45. Escopo módulo peças HTML/JS, espelhos e testes. Coluna Fornecedor confirmada na planilha original; snapshots antigos exigem reimportação para preencher fornecedor.

## Seletor pesquisável
Reserva ChatGPT, base 9eecb2476d658900992ee607ce517a503ebe6a33. Escopo HTML/CSS/UI de peças, espelhos www, navegação de overlay em script.js se necessária, testes e checkpoint. Preservar filtro e snapshot.

## Correção de geometria do seletor
Reserva ChatGPT, base 6418a5fab9ba7e0317fd6db6f6d46a5f19eaddfb. CSS local e www, teste de regressão, checkpoint. Dropdown fora do fluxo, alinhamento superior dos filtros.
