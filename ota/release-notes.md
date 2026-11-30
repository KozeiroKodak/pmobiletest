PMobile — correção emergencial de layout no Início (após OTA 0.0.444).
- Causa comprovada: cba-theme.css concentrava a regra display:flex/flex-direction:column da identificação; quando Monocromático ou Ciano desabilitavam essa folha, o nome e o selo de sessão ficavam na mesma linha e quebravam o layout.
- Restauração da estrutura vertical no CSS próprio da tela de boas-vindas (inicio-modelo9.css), independente de qual das três skins está ativa.
- Nome de usuário longo quebra em linhas separadas; selo de sessão fica abaixo do nome, sem sobreposição; botão Iniciar, manutenção de login e troca de usuário permanecem centralizados.
- Arquivo www espelhado para Android, query string do CSS alterado para 0.0.445 para impedir uso do cache anterior.
- Imagem pessoal do usuário, foto de fundo, logo CBA DIESEL LOGÍSTICA e suas cores aprovadas não foram modificadas. Nenhuma lógica de login, Supabase, sincronização, rastreio ou financeiro foi alterada.
- Regressão automática em Chrome nas skins mono, cyan e cba e larguras 360/390/430 verifica posições e não sobreposição entre nome, selo, botão e controles.
