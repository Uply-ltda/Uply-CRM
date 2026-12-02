-- Pipelines (pipes) do Kanban e vínculo das etapas a cada pipe.
create table if not exists public.pipes_kanban (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  ordem integer not null default 0,
  ativo boolean not null default true,
  eliminado boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create unique index if not exists idx_pipes_kanban_nome_ativo
  on public.pipes_kanban (lower(nome)) where eliminado = false;

alter table public.etapas_kanban
  add column if not exists pipeline_id uuid references public.pipes_kanban(id);

insert into public.pipes_kanban (nome, ordem, ativo, eliminado)
select 'Pipeline Principal', 1, true, false
where not exists (
  select 1 from public.pipes_kanban where lower(nome) = lower('Pipeline Principal') and eliminado = false
);

update public.etapas_kanban
set pipeline_id = (
  select id from public.pipes_kanban
  where lower(nome) = lower('Pipeline Principal') and eliminado = false
  order by ordem asc limit 1
)
where pipeline_id is null;

create index if not exists idx_etapas_kanban_pipeline_ordem
  on public.etapas_kanban (pipeline_id, ordem) where eliminado = false;

