import { NextResponse } from 'next/server';
import { withAuthAndPermission } from '@/lib/auth';
import { sanitizePayload, getClientIp, registrarAuditoria } from '@/lib/supabase';

export const GET = withAuthAndPermission(async (_request, _context, { db }) => {
  const { data, error } = await db.from('pipes_kanban')
    .select('id, nome, ordem, ativo, eliminado')
    .eq('eliminado', false).eq('ativo', true).order('ordem', { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ pipes: data || [] });
}, 'kanban', 'access');

export const POST = withAuthAndPermission(async (request, _context, { session, db }) => {
  const body = sanitizePayload(await request.json());
  const name = String(body?.name || body?.nome || '').trim();
  if (!name) return NextResponse.json({ error: 'Informe o nome do pipe.' }, { status: 400 });

  const { data: existing } = await db.from('pipes_kanban').select('id, nome, eliminado').ilike('nome', name).limit(1);
  if (existing?.some((pipe) => !pipe.eliminado)) {
    return NextResponse.json({ error: 'Já existe um pipe com este nome.' }, { status: 409 });
  }

  const { data: all } = await db.from('pipes_kanban').select('ordem').eq('eliminado', false);
  const maxOrder = (all || []).reduce((max, row) => Math.max(max, Number(row.ordem) || 0), 0);
  const { data: created, error } = await db.from('pipes_kanban').insert({ nome: name, ordem: maxOrder + 1, ativo: true, eliminado: false })
    .select('id, nome, ordem, ativo, eliminado').single();
  if (error || !created) return NextResponse.json({ error: error?.message || 'Não foi possível criar o pipe.' }, { status: 400 });

  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'kanban', acao: 'create', tabelaAfetada: 'pipes_kanban', registroId: created.id, dadosNovos: created, ipEndereco: getClientIp(request) });
  return NextResponse.json({ pipe: created }, { status: 201 });
}, 'kanban', 'create');
