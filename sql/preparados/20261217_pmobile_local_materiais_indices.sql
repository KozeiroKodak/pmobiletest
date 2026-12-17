-- ============================================================================
-- PREPARADO — NÃO APLICADO EM PRODUÇÃO (Missão Produção 02, ACH-17, P3)
-- Índice para public.pmobile_local_materiais (catálogo local do módulo Dados
-- locais). Situação observada ao vivo em 17/12/2026 (somente leitura):
-- a tabela possui apenas 1 índice (PK).
--
-- Colunas confirmadas via information_schema (17/12/2026):
--   codigo, descricao, referencia, marca, quantidade_item, quantidade_total,
--   quantidade_reservada, local, atualizado_em
--
-- Condições para aplicação (todas obrigatórias):
--   1. Autorização do proprietário (missão Produção 02 não autorizou banco).
--   2. Teste prévio em staging/banco de desenvolvimento.
--   3. Medição de volume real (SELECT count(*)) e EXPLAIN ANALYZE antes/depois.
--   4. Em produção com tráfego, preferir CREATE INDEX CONCURRENTLY
--      (fora de transação) para não bloquear escrita.
--
-- Rollback: DROP INDEX IF EXISTS public.ix_pmobile_local_materiais_codigo;
--           DROP INDEX IF EXISTS public.ix_pmobile_local_materiais_descricao;
-- ============================================================================

CREATE INDEX IF NOT EXISTS ix_pmobile_local_materiais_codigo
  ON public.pmobile_local_materiais (codigo);

CREATE INDEX IF NOT EXISTS ix_pmobile_local_materiais_descricao
  ON public.pmobile_local_materiais (descricao);

-- Candidato opcional (avaliar se o filtro por local for frequente):
-- CREATE INDEX IF NOT EXISTS ix_pmobile_local_materiais_local
--   ON public.pmobile_local_materiais (local);
