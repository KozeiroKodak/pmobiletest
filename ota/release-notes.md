PMobile — Clientes: informações financeiras iguais à tela Valores Totais.
- Em Transportes → Clientes → Ranking de NFs → Informações financeiras das NFs, a consulta passa a reproduzir a apresentação de Valores Totais, filtrada pelo cliente e cidade selecionados.
- Cartões: Total das notas fiscais, Fretes embutidos (cliente paga), Total dos fretes, Custo do frete Nunes, Custo final e % Final.
- Opções de visualização Ano, Mês e Transportadora, com períodos expansíveis e contagem de lançamentos; o mês mais recente aparece expandido inicialmente.
- Fonte e fórmulas equivalentes às RPCs de Valores Totais: lançamentos ativos do Rastreio; percentual final = custo final dividido pelo valor das NFs.
- Carregamento sob demanda por IDs de rastreio, somente ADMIN, via RPC read-only com verificação no Supabase. Não edita notas ou base financeira.
- Mantém a conferência de nomes, o ranking por NF distinta, a pesquisa por cidade e período e as decisões de equivalência existentes.
- Atenção: a visualização usa lançamentos ativos e pode incluir NFs repetidas/reenvios; não representa faturamento fiscal conciliado nem lucro.
- Tema visual de referência: cartões escuros, destaques dourados e responsividade para telas pequenas; arquivos Web sincronizados em /www e publicados via OTA.
