import { NextResponse } from 'next/server';
import { withAuthAndPermission } from '@/lib/auth';
import { sanitizePayload, getClientIp, registrarAuditoria } from '@/lib/supabase';

export const GET = withAuthAndPermission(async (_request, _context, { db }) => {
  const { data, error } = await db.from('contas_correntes')
    .select('id, nome, banco, agencia, numero_conta, saldo_inicial, ativo, eliminado')
    .eq('eliminado', false).order('nome', { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ accounts: (data || []).map((a) => ({ id: a.id, name: a.nome, bank: a.banco || '', branch: a.agencia || '', number: a.numero_conta || '', openingBalance: Number(a.saldo_inicial) || 0, active: a.ativo !== false })) });
}, 'financeiro', 'access');

export const POST = withAuthAndPermission(async (request, _context, { session, db }) => {
  const body = sanitizePayload(await request.json());
  const name = String(body?.name || body?.nome || '').trim();
  if (!name) return NextResponse.json({ error: 'Informe o nome da conta corrente.' }, { status: 400 });
  const row = { nome: name, banco: String(body?.bank || '').trim() || null, agencia: String(body?.branch || '').trim() || null, numero_conta: String(body?.number || '').trim() || null, saldo_inicial: Number(body?.openingBalance) || 0, ativo: true, eliminado: false };
  const { data, error } = await db.from('contas_correntes').insert(row).select('id, nome, banco, agencia, numero_conta, saldo_inicial, ativo').single();
  if (error || !data) return NextResponse.json({ error: error?.message || 'Não foi possível criar a conta.' }, { status: 400 });
  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'financeiro', acao: 'create', tabelaAfetada: 'contas_correntes', registroId: data.id, dadosNovos: data, ipEndereco: getClientIp(request) });
  return NextResponse.json({ account: { id: data.id, name: data.nome, bank: data.banco || '', branch: data.agencia || '', number: data.numero_conta || '', openingBalance: Number(data.saldo_inicial) || 0, active: true } }, { status: 201 });
}, 'financeiro', 'create');

export const PUT = withAuthAndPermission(async (request, _context, { session, db }) => {
  const ip = getClientIp(request);
  const body = sanitizePayload(await request.json());
  const id = body?.id;
  const name = String(body?.name || body?.nome || '').trim();
  if (!id || !name) return NextResponse.json({ error: 'Informe a conta e o nome.' }, { status: 400 });
  const update = { nome: name, banco: String(body?.bank || '').trim() || null, agencia: String(body?.branch || '').trim() || null, numero_conta: String(body?.number || '').trim() || null, saldo_inicial: Number(body?.openingBalance) || 0, atualizado_em: new Date().toISOString() };
  const { data, error } = await db.from('contas_correntes').update(update).eq('id', id).eq('eliminado', false)
    .select('id, nome, banco, agencia, numero_conta, saldo_inicial, ativo').maybeSingle();
  if (error || !data) return NextResponse.json({ error: error?.message || 'Conta não encontrada.' }, { status: 400 });
  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'financeiro', acao: 'edit', tabelaAfetada: 'contas_correntes', registroId: id, dadosNovos: data, ipEndereco: ip });
  return NextResponse.json({ account: { id: data.id, name: data.nome, bank: data.banco || '', branch: data.agencia || '', number: data.numero_conta || '', openingBalance: Number(data.saldo_inicial) || 0, active: data.ativo !== false } });
}, 'financeiro', 'edit');

export const DELETE = withAuthAndPermission(async (request, _context, { session, db }) => {
  const id = new URL(request.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Informe a conta a remover.' }, { status: 400 });
  const { count, error: usageError } = await db.from('lancamentos_financeiros').select('id', { count: 'exact', head: true }).eq('conta_corrente_id', id).eq('eliminado', false);
  if (usageError) return NextResponse.json({ error: usageError.message }, { status: 400 });
  if (count > 0) return NextResponse.json({ error: 'Esta conta possui lançamentos vinculados. Edite os lançamentos antes de removê-la.' }, { status: 409 });
  const { data, error } = await db.from('contas_correntes').update({ eliminado: true, ativo: false, atualizado_em: new Date().toISOString() }).eq('id', id).eq('eliminado', false).select('id, nome').maybeSingle();
  if (error || !data) return NextResponse.json({ error: error?.message || 'Conta não encontrada.' }, { status: 400 });
  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'financeiro', acao: 'delete', tabelaAfetada: 'contas_correntes', registroId: id, dadosAnteriores: data, dadosNovos: { eliminado: true }, ipEndereco: getClientIp(request) });
  return NextResponse.json({ success: true, id });
}, 'financeiro', 'delete');
