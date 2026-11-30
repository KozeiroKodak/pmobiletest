PMobile — informações financeiras das NFs no Ranking de Clientes.
- Em Transportes → Clientes → Ranking de NFs, "Ver notas deste cliente" foi substituído por "Informações financeiras das NFs".
- Ao expandir um cliente, cada NF mostra o valor da nota, frete de transporte, frete embutido, índice de custo/NF e a data de envio.
- Inclui subtotal estimado por cliente de NFs sem conflitos, deduplicadas por número dentro do cliente e cidade. Usa centavos inteiros para precisão monetária.
- NFs com valores conflitantes, números inválidos, valores ausentes/não positivos e identificadores operacionais E/P/R ficam identificadas e fora do subtotal; os números originais continuam visíveis.
- Fretes não são acrescentados ao valor das NFs e índices de custo não são tratados como margem/lucro.
- O subtotal não representa faturamento fiscal confirmado: o PMobile ainda não possui validação fiscal de cancelamentos e devoluções.
- A interface permanece exclusiva para administradores; nenhuma alteração no OneDrive, rastreios, PMEntregas ou banco Supabase.
- Publicação de arquivos Web por OTA, sincronizados com /www e protegidos por testes automatizados.
