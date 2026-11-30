PMobile — correção global da aplicação de skins (CSS).
- Identificados e auditados os 34 estilos CSS ativos do PMobile: algumas telas continuavam com cores ciano/verde/roxo fixas após selecionar Monocromático.
- Configurações, Dados locais, Locais e Contagem manual agora usam tokens de cor global em vez dos antigos valores fixos, com fontes espelhadas no Android.
- Camada complementar de cobertura global para Pesquisa, Reservas, Valores Totais, Clientes, Cotações, Perfil, Editor de fotos, Boas-vindas e menus. Preservei a geometria e as funções.
- A skin Monocromática define agora também --fundo-card, --pm-acento-rgb e tons auxiliares; Ciano usa seus valores ciano e CBA Original permanece a identidade visual aprovada (cba-theme.css inalterado).
- Avisos de status, pendências, confirmações, divergências, prioridade, erro e sucesso não foram recoloridos; a imagem e a logomarca CBA não foram modificadas.
- Atualização dos query strings de CSS para evitar cache obsoleto no Android após a OTA.
- Nova regressão de computed styles com Chrome em 390 e 430px para as três skins, sem alterar o Supabase, Rastreios, OneDrive ou outros aplicativos.
