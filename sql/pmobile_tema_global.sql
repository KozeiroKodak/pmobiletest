-- PMobile: skin global única para todos os usuários, alterável somente por ADMIN.
-- Migração aditiva; não modifica rastreios, importadores, clientes ou outras aplicações.
create table if not exists public.pmobile_tema_global (
 id smallint primary key default 1 check (id = 1),
 tema text not null default 'mono' check (tema in ('mono','cyan','cba')),
 alterado_em timestamptz not null default now(),
 alterado_por text
);
alter table public.pmobile_tema_global enable row level security;
revoke all on table public.pmobile_tema_global from public,anon,authenticated;
insert into public.pmobile_tema_global(id,tema) values(1,'mono')
on conflict(id) do nothing;

create or replace function public.pmobile_tema_global_obter()
returns text
language sql security definer set search_path = ''
as $$
 select coalesce((select g.tema from public.pmobile_tema_global g where g.id = 1),'mono')::text;
$$;

create or replace function public.pmobile_tema_global_definir(
 p_usuario text,p_credencial text,p_tema text
)
returns text language plpgsql security definer set search_path = ''
as $$
declare v record;
begin
 select * into v from private.pmobile_validar_usuario(p_usuario,p_credencial) limit 1;
 if v.usuario_id is null or v.nivel <> 'ADMIN' then
   raise exception 'Somente um administrador pode mudar a skin global' using errcode='42501';
 end if;
 if p_tema is null or p_tema not in ('mono','cyan','cba') then
   raise exception 'Skin inválida' using errcode='22023';
 end if;
 insert into public.pmobile_tema_global(id,tema,alterado_em,alterado_por)
 values (1,p_tema,now(),left(coalesce(p_usuario,''),128))
 on conflict(id) do update set tema=excluded.tema,
   alterado_em=excluded.alterado_em,alterado_por=excluded.alterado_por;
 return p_tema;
end;
$$;
revoke all on function public.pmobile_tema_global_obter() from public,anon,authenticated;
revoke all on function public.pmobile_tema_global_definir(text,text,text) from public,anon,authenticated;
grant execute on function public.pmobile_tema_global_obter() to anon,authenticated;
grant execute on function public.pmobile_tema_global_definir(text,text,text) to anon,authenticated;
