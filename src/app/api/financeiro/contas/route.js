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
