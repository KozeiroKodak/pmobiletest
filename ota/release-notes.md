PMobile — diagnóstico exato de linhas inválidas na sincronização OneDrive.

- Antes de chamar o RPC de sincronização, o PMobile valida os mesmos identificadores obrigatórios exigidos pelo Supabase: linha de origem, Nota Fiscal, cliente e transportadora.
- Quando houver inconsistência, o erro agora informa a linha real da planilha e o campo inválido, por exemplo: "Linha 10037: Transportadora vazia".
- Linhas de origem repetidas também são apontadas antes do envio.
- O diagnóstico limita a mensagem visível e informa quantas linhas inválidas adicionais existem, evitando travar a interface em arquivos grandes.
- A base anterior continua preservada; nenhuma linha inválida é gravada parcialmente.
- O fluxo manual tolerante não foi alterado.
- Incluído teste de regressão para transportadora vazia, NF/cliente vazios, linha repetida e ordem de validação antes do RPC.
