-- ============================================================================
-- PREPARADO — NÃO APLICADO EM PRODUÇÃO (Missão Produção 02, ACH-18/ACH-19, P3)
-- Hardening da exposição de RPCs SECURITY DEFINER (matriz individual em
-- docs/auditoria/FUNCOES_SECURITY_DEFINER_MATRIZ_2026-12-17.md).
--
-- Antes de aplicar:
--   1. Autorização do proprietário (missão Produção 02 não autorizou banco).
--   2. Conferir assinaturas exatas em produção:
--        SELECT p.proname, pg_get_function_identity_arguments(p.oid)
--          FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
--         WHERE p.proname IN ('pmobile_validar_usuario', 'autenticar_usuario');
--   3. Testar em staging o fluxo completo (login, primeiro acesso, rastreio).
--
-- ACH-19 — private.pmobile_validar_usuario é a ÚNICA função definer com ACL
-- default PUBLIC no banco (119 analisadas). O schema private NÃO é exposto pelo
-- PostgREST (mitigação efetiva), mas o default é descuido. O REVOKE abaixo não
-- afeta as funções definer (dono postgres) que o chamam internamente.
-- ============================================================================

REVOKE EXECUTE ON FUNCTION private.pmobile_validar_usuario(text, text)
  FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- ACH-18 — overload de 1 argumento de public.autenticar_usuario (sonda de token
-- pendente): retorna metadados (id/nome/nível) de contas com token pendente e
-- sem senha, sem exigir credencial — enumeração limitada. O cliente web usa
-- somente o overload de 2 argumentos (script.js:822 e 1245 confirmados).
-- MANTIDO COMENTADO até confirmar que nenhum fluxo (ex.: primeiro acesso em
-- aparelho, sql/pmobile_primeiro_acesso_aparelho.sql) invoque o overload de
-- 1 argumento; caso positivo, manter a função e registrar a decisão.
-- ============================================================================

-- REVOKE EXECUTE ON FUNCTION public.autenticar_usuario(text)
--   FROM PUBLIC, anon, authenticated;

-- Rollback (referência):
--   GRANT EXECUTE ON FUNCTION private.pmobile_validar_usuario(text, text) TO PUBLIC;
