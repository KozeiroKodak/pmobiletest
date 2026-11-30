PMobile — chave seletora de skins GLOBAIS (somente ADMIN).
- Monocromático é o padrão inicial obrigatório, independente de usuário, inclusive antes do login.
- Em Configurações → Administração → Skin global do PMobile, o administrador pode selecionar Monocromático, Ciano Industrial ou CBA Original e aplicar para todos.
- Uma única escolha fica no Supabase do PMobile: leitura de tema pública (somente o identificador da skin) e escrita condicionada à autenticação administrativa, com tabela RLS sem permissões diretas.
- Usuários conectados sincronizam o tema automaticamente a cada ~45 segundos, ao abrir o app, ao retomar a janela ou recuperar a conexão; offline mantém a última skin global confirmada.
- Camadas CSS são selecionadas sem descarregar o tema monocromático base: mono, mono+ciano ou composição original mono+ciano+CBA; a identidade visual CBA e os ícones do aplicativo não são alterados.
- Ajustes de cores na área financeira de Clientes acompanham a skin global; todas as funcionalidades e cores semânticas operacionais permanecem preservadas.
- Sem mudanças na sincronização OneDrive, Rastreios, notas fiscais, PMEntregas ou outros aplicativos. Arquivos espelhados para Android e publicação pelo fluxo OTA oficial.
