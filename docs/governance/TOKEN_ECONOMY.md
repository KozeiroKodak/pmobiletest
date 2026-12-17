# TOKEN_ECONOMY — Economia de Contexto e Tokens (PMobile)

> **Origem:** reconstruído localmente em 17/12/2026 (Missão Produção 02) a partir de fontes
> próprias do PMobile: `AGENTS.md` (repositório, PIM global v1, regra 4) e convenções de missão
> observadas. **Verificado:** este documento não existe na referência Eleanor (uso apenas de
> leitura em Produção 02); portanto não há cópia cross-projeto.

## Regras

1. **Economizar contexto:** filtrar logs e consultas, agrupar operações, não repetir auditorias,
   não usar subagentes sem pedido (PIM regra 4).
2. Após **três tentativas sem progresso**: salvar checkpoint e avançar nos itens independentes.
3. **Não repetir etapas já comprovadas** com evidência na sessão/ciclo atual; retomar por
   checkpoint e reler apenas o que mudou.
4. Consultas compactas: agregados antes de listas completas; saída JSON com filtros; `tail`/`head`
   controlados; nunca dumpar tabelas grandes sem necessidade.
5. Relatório **único e curto**: SHA, testes, links e bloqueios; distinguir passou / falhou /
   pendente / não executado (PIM regra 7).
6. Memória: ler o arquivo antes de editar; escrever atualizações concretas, nunca placeholders.
7. Arquivos já auditados no ciclo corrente: referenciar seção, não reler integralmente.
8. Varreduras automatizadas (grep/sha1sum/agregados SQL) antes de leitura manual extensa.
