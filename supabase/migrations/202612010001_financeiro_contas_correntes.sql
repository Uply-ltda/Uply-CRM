-- Contas correntes e vínculo das baixas ao caixa real da Uply.
create table if not exists public.contas_correntes (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  banco text,
  agencia text,
  numero_conta text,
  saldo_inicial numeric(14,2) not null default 0,
  ativo boolean not null default true,
  eliminado boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.lancamentos_financeiros
  add column if not exists conta_corrente_id uuid references public.contas_correntes(id);

alter table public.empresas alter column documento drop not null;
alter table public.empresas alter column email drop not null;

create index if not exists idx_lancamentos_conta_liquidacao
  on public.lancamentos_financeiros (conta_corrente_id, data_liquidacao)
  where eliminado = false and situacao = 'pago';
