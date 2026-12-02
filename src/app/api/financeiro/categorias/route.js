import { NextResponse } from 'next/server';
import { withAuthAndPermission } from '@/lib/auth';
import {
  sanitizePayload,
  getClientIp,
  registrarAuditoria,
  mapCategoriasFromDb,
} from '@/lib/supabase';

export const GET = withAuthAndPermission(
  async (_request, _context, { db }) => {
    const [catRes, subcatRes] = await Promise.all([
      db
        .from('categorias_financeiras')
        .select('id, tipo, nome, ativo, eliminado')
        .eq('eliminado', false)
        .order('nome', { ascending: true }),
      db
        .from('subcategorias_financeiras')
        .select('id, categoria_id, nome, ativo, eliminado')
        .eq('eliminado', false)
        .order('nome', { ascending: true }),
    ]);

    if (catRes.error) {
      return NextResponse.json({ error: catRes.error.message }, { status: 400 });
    }

    const categories = mapCategoriasFromDb(catRes.data || [], subcatRes.data || []);
    return NextResponse.json({ categories });
  },
  'financeiro',
  'access'
);

export const POST = withAuthAndPermission(
  async (request, _context, { session, db }) => {
    const ip = getClientIp(request);
    const rawBody = await request.json();
    const body = sanitizePayload(rawBody);

    // Inclusão de subcategoria em uma categoria existente
    if (body?.action === 'create_subcategory' || body?.categoryId || body?.categoria_id) {
      const categoryId = body?.categoryId || body?.categoria_id;
      const subName = (body?.name || body?.nome || '').trim();

      if (!categoryId || !subName) {
        return NextResponse.json(
          { error: 'Categoria pai e nome da subcategoria são obrigatórios.' },
          { status: 400 }
        );
      }

      const { data: createdSub, error: subErr } = await db
        .from('subcategorias_financeiras')
        .insert({
          categoria_id: categoryId,
          nome: subName,
          ativo: true,
          eliminado: false,
        })
        .select('id, categoria_id, nome, ativo, eliminado')
        .single();

      if (subErr || !createdSub) {
        return NextResponse.json(
          { error: subErr?.message || 'Erro ao adicionar subcategoria.' },
          { status: 400 }
        );
      }

      await registrarAuditoria(db, {
        usuarioId: session.sub,
        modulo: 'financeiro',
        acao: 'create',
        tabelaAfetada: 'subcategorias_financeiras',
        registroId: createdSub.id,
        dadosNovos: createdSub,
        ipEndereco: ip,
      });

      return NextResponse.json({ subcategory: createdSub }, { status: 201 });
    }

    // Inclusão de nova categoria principal ('entrada' | 'saida')
    const tipo = body?.type || body?.tipo || 'entrada';
    const nome = (body?.name || body?.nome || '').trim();

    if (!nome || !['entrada', 'saida'].includes(tipo)) {
      return NextResponse.json(
        { error: 'Informe um tipo válido ("entrada" ou "saida") e o nome da categoria.' },
        { status: 400 }
      );
    }

    const { data: createdCat, error: catErr } = await db
      .from('categorias_financeiras')
      .insert({
        tipo,
        nome,
        ativo: true,
        eliminado: false,
      })
      .select('id, tipo, nome, ativo, eliminado')
      .single();

    if (catErr || !createdCat) {
      return NextResponse.json(
        { error: catErr?.message || 'Erro ao cadastrar categoria financeira.' },
        { status: 400 }
      );
    }

    // Insere subcategoria padrão 'Geral'
    const defaultSubName = 'Geral';
    const { data: defaultSub } = await db.from('subcategorias_financeiras').insert({
      categoria_id: createdCat.id,
      nome: defaultSubName,
      ativo: true,
      eliminado: false,
    }).select('id, categoria_id, nome, ativo, eliminado').single();

    await registrarAuditoria(db, {
      usuarioId: session.sub,
      modulo: 'financeiro',
      acao: 'create',
      tabelaAfetada: 'categorias_financeiras',
      registroId: createdCat.id,
      dadosNovos: createdCat,
      ipEndereco: ip,
    });

    return NextResponse.json(
      {
        category: {
          id: createdCat.id,
          name: createdCat.nome,
          type: createdCat.tipo,
          subcategories: [defaultSubName],
          subcategoryItems: defaultSub ? [{ id: defaultSub.id, name: defaultSub.nome }] : [],
        },
      },
      { status: 201 }
    );
  },
  'financeiro',
  'create'
);

export const PATCH = withAuthAndPermission(async (request, _context, { session, db }) => {
  const ip = getClientIp(request);
  const body = sanitizePayload(await request.json());
  const name = String(body?.name || body?.nome || '').trim();
  const isSubcategory = body?.action === 'update_subcategory';
  const id = isSubcategory ? body?.subcategoryId : body?.categoryId;
  if (!id || !name) return NextResponse.json({ error: 'Informe o nome para salvar a alteração.' }, { status: 400 });

  const table = isSubcategory ? 'subcategorias_financeiras' : 'categorias_financeiras';
  const patch = isSubcategory ? { nome: name, atualizado_em: new Date().toISOString() } : { nome: name, atualizado_em: new Date().toISOString() };
  const { data: updated, error } = await db.from(table).update(patch).eq('id', id).eq('eliminado', false)
    .select(isSubcategory ? 'id, categoria_id, nome, ativo, eliminado' : 'id, tipo, nome, ativo, eliminado').maybeSingle();
  if (error || !updated) return NextResponse.json({ error: error?.message || 'Categoria não encontrada.' }, { status: 400 });

  const financeField = isSubcategory ? 'subcategoria_id' : 'categoria_id';
  const financeNameField = isSubcategory ? 'subcategoria_nome' : 'categoria_nome';
  const { error: linkedError } = await db.from('lancamentos_financeiros').update({ [financeNameField]: name, atualizado_em: new Date().toISOString() }).eq(financeField, id).eq('eliminado', false);
  if (linkedError) return NextResponse.json({ error: linkedError.message }, { status: 400 });
  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'financeiro', acao: 'edit', tabelaAfetada: table, registroId: id, dadosNovos: updated, ipEndereco: ip });
  return NextResponse.json(isSubcategory ? { subcategory: updated } : { category: updated });
}, 'financeiro', 'edit');

export const DELETE = withAuthAndPermission(async (request, _context, { session, db }) => {
  const ip = getClientIp(request);
  const body = sanitizePayload(await request.json());
  const isSubcategory = body?.kind === 'subcategory';
  const id = isSubcategory ? body?.subcategoryId : body?.categoryId;
  if (!id) return NextResponse.json({ error: 'Informe o item a remover.' }, { status: 400 });
  const field = isSubcategory ? 'subcategoria_id' : 'categoria_id';
  const { count, error: usageError } = await db.from('lancamentos_financeiros').select('id', { count: 'exact', head: true }).eq(field, id).eq('eliminado', false);
  if (usageError) return NextResponse.json({ error: usageError.message }, { status: 400 });
  if (count > 0) return NextResponse.json({ error: 'Este item está vinculado a lançamentos financeiros e não pode ser removido.' }, { status: 409 });

  const table = isSubcategory ? 'subcategorias_financeiras' : 'categorias_financeiras';
  const { data: item, error: itemError } = await db.from(table)
    .select(isSubcategory ? 'id, categoria_id, nome' : 'id, tipo, nome')
    .eq('id', id).eq('eliminado', false).maybeSingle();
  if (itemError || !item) return NextResponse.json({ error: itemError?.message || 'Item não encontrado.' }, { status: 404 });
  if (!isSubcategory) {
    const { data: childCategories, error: childError } = await db.from('subcategorias_financeiras')
      .select('id').eq('categoria_id', id).eq('eliminado', false);
    if (childError) return NextResponse.json({ error: childError.message }, { status: 400 });
    const childIds = (childCategories || []).map((child) => child.id);
    if (childIds.length) {
      const { count: childUsage, error: childUsageError } = await db.from('lancamentos_financeiros')
        .select('id', { count: 'exact', head: true }).in('subcategoria_id', childIds).eq('eliminado', false);
      if (childUsageError) return NextResponse.json({ error: childUsageError.message }, { status: 400 });
      if (childUsage > 0) return NextResponse.json({ error: 'Esta categoria possui subcategorias vinculadas a lançamentos e não pode ser removida.' }, { status: 409 });
    }
  }
  const { error } = await db.from(table).update({ eliminado: true, ativo: false, atualizado_em: new Date().toISOString() }).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!isSubcategory) await db.from('subcategorias_financeiras').update({ eliminado: true, ativo: false, atualizado_em: new Date().toISOString() }).eq('categoria_id', id);
  await registrarAuditoria(db, { usuarioId: session.sub, modulo: 'financeiro', acao: 'delete', tabelaAfetada: table, registroId: id, dadosAnteriores: item, dadosNovos: { eliminado: true }, ipEndereco: ip });
  return NextResponse.json({ success: true, id, kind: isSubcategory ? 'subcategory' : 'category' });
}, 'financeiro', 'delete');

