-- Clientes / Valores Totais por cliente — somente leitura, mesma fonte financeira da área Valores Totais.
-- Nenhum dado fiscal, financeiro ou de rastreio é alterado.
create or replace function public.pmobile_clientes_financeiro_detalhe(
 p_usuario text,p_credencial text,p_ids uuid[]
)
returns table(
 rastreio_id uuid,data_envio date,transportadora text,notas_fiscais text,
 valor_nf numeric,valor_frete_embutido numeric,valor_frete numeric,
 custo_nunes numeric,custo_final numeric
)
language plpgsql security definer set search_path = ''
as $$
declare v record;
begin
 select * into v from private.pmobile_validar_usuario(p_usuario,p_credencial) limit 1;
 if v.usuario_id is null or v.nivel <> 'ADMIN' then
  raise exception 'Acesso administrativo negado' using errcode='42501';
 end if;
 if p_ids is null or cardinality(p_ids)=0 or cardinality(p_ids)>2000 then
  raise exception 'Quantidade inválida de registros para análise financeira' using errcode='22023';
 end if;
 return query
 select r.id,r.data_envio,
   coalesce(nullif(btrim(r.transportadora),''),'Não informada'),
   r.notas_fiscais,r.valor_nf,r.valor_frete_embutido,r.valor_frete,
   r.custo_nunes,r.custo_final
 from public.rastreios r
 left join public.rastreio_fontes f on f.id=r.fonte_id
 where r.id=any(p_ids)
   and r.data_envio is not null
   and (r.fonte_id is null or f.ativo=true)
   and (r.importacao_id is null or exists(
     select 1 from public.rastreio_importacoes i
     where i.id=r.importacao_id and i.status='CONCLUIDA'
   ))
 order by r.data_envio desc,r.id;
end;
$$;
revoke all on function public.pmobile_clientes_financeiro_detalhe(text,text,uuid[]) from public;
grant execute on function public.pmobile_clientes_financeiro_detalhe(text,text,uuid[]) to anon,authenticated;
