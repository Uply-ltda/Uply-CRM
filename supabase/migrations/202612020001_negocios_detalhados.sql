alter table public.projetos
  add column if not exists itens_negocio jsonb not null default '[]'::jsonb,
  add column if not exists campos_personalizados jsonb not null default '[]'::jsonb;
