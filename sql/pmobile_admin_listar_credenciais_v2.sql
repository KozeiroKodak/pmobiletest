-- ============================================================================
-- REFERÊNCIA RECUPERADA DO PRODUÇÃO — 17/12/2026 (Missão Produção 02, ACH-20, P3)
--
-- public.pmobile_admin_listar_credenciais_v2 existe no Supabase
-- rxyvllbebtgbfbqoimwe (verificado por consulta somente leitura em pg_proc) e
-- NÃO estava documentada no sql/ do repositório (drift repo↔produção).
--
-- Este arquivo é DOCUMENTAÇÃO DE ESTADO: a definição vigente já está no banco;
-- NÃO reaplicar automaticamente. Assinatura, tipo de retorno e search_path
-- recuperados de pg_proc (pg_get_function_arguments / pg_get_function_result /
-- proconfig). O corpo foi recuperado de prosrc; os delimitadores $listar$/$$
-- não são preservados em prosrc — o delimitador abaixo é reconstrução.
--
-- Diferença vs v1 (sql/pmobile_credenciais_provisorias_admin.sql):
-- inclui u.ultimo_acesso_em no retorno. ACLs de EXECUTE em produção devem ser
-- conferidas no banco antes de qualquer mudança (padrão v1: REVOKE + GRANT a
-- anon/authenticated com autenticação ADMIN interna via crypt).
-- ============================================================================

CREATE OR REPLACE FUNCTION public.pmobile_admin_listar_credenciais_v2(
 p_admin_usuario text, p_admin_credencial text
)
RETURNS TABLE(id bigint, nome text, usuario text, nivel text, ativo boolean,
 senha_definida boolean, senha_provisoria boolean, token_pendente boolean,
 senha_criada_em timestamp with time zone, token_criado_em timestamp with time zone,
 ultimo_acesso_em timestamp with time zone)
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
begin
 if not exists (
  select 1 from public.usuarios a
  where pg_catalog.lower(a.usuario)=pg_catalog.lower(pg_catalog.btrim(p_admin_usuario))
    and a.ativo is true
    and a.nivel='ADMIN'
    and a.senha_hash is not null
    and extensions.crypt(p_admin_credencial,a.senha_hash)=a.senha_hash
 ) then
   raise exception 'Acesso administrativo negado.' using errcode='42501';
 end if;
 return query
 select u.id,u.nome,u.usuario,u.nivel,u.ativo,
   (u.senha_hash is not null),u.senha_provisoria,(u.token_hash is not null),
   u.senha_criada_em,u.token_criado_em,u.ultimo_acesso_em
 from public.usuarios u
 order by pg_catalog.lower(u.nome),pg_catalog.lower(u.usuario),u.id;
end $$;
