import { NextResponse } from 'next/server';
import { withAuthAndPermission } from '@/lib/auth';
import { sanitizePayload, getClientIp, registrarAuditoria } from '@/lib/supabase';

export const GET = withAuthAndPermission(
  async (_request, _context, { db }) => {
    const { data, error } = await db
      .from('etapas_kanban')
      .select('id, nome, ordem, pipeline_id, cor_hex, exige_confirmacao_critica, eliminado')
      .eq('eliminado', false)
      .order('ordem', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      stages: (data || []).map((s) => s.nome),
      stageObjects: data || [],
    });
  },
  'kanban',
  'access'
);

export const POST = withAuthAndPermission(
  async (request, _context, { session, db }) => {
    const ip = getClientIp(request);
    const rawBody = await request.json();
    const body = sanitizePayload(rawBody);

    const nome = (body?.name || body?.nome || '').trim();
    const pipelineId = body?.pipeId || body?.pipeline_id || null;
    if (!nome) {
      return NextResponse.json(
        { error: 'Informe o nome da nova etapa do Kanban.' },
        { status: 400 }
      );
    }
    if (!pipelineId) return NextResponse.json({ error: 'Selecione o pipe da nova etapa.' }, { status: 400 });
    const { data: pipeline } = await db.from('pipes_kanban').select('id').eq('id', pipelineId).eq('ativo', true).eq('eliminado', false).maybeSingle();
    if (!pipeline) return NextResponse.json({ error: 'O pipe selecionado não está disponível.' }, { status: 400 });

    const { data: allStages } = await db
      .from('etapas_kanban')
      .select('id, nome, ordem, pipeline_id, eliminado')
      .order('ordem', { ascending: true });

    const existingActive = (allStages || []).find(
      (s) => !s.eliminado && s.pipeline_id === pipelineId && s.nome.toLowerCase() === nome.toLowerCase()
    );
    if (existingActive) {
      return NextResponse.json(
        { error: 'Já existe uma etapa ativa com este nome no Kanban.' },
        { status: 400 }
      );
    }

    const maxOrder = (allStages || [])
      .filter((s) => !s.eliminado && s.pipeline_id === pipelineId)
      .reduce((acc, cur) => Math.max(acc, Number(cur.ordem) || 0), 0);

    const existingDeleted = (allStages || []).find(
      (s) => s.eliminado && s.pipeline_id === pipelineId && s.nome.toLowerCase() === nome.toLowerCase()
    );

    const exigeConfirmacao = ['Cancelado', 'Faturado', 'Concluído'].includes(nome);
    let stageObj = null;

    if (existingDeleted) {
      const { data: restored, error: rErr } = await db
        .from('etapas_kanban')
        .update({
          nome,
          pipeline_id: pipelineId,
          ordem: maxOrder + 1,
          eliminado: false,
          exige_confirmacao_critica: exigeConfirmacao,
          atualizado_em: new Date().toISOString(),
        })
        .eq('id', existingDeleted.id)
        .select('id, nome, ordem, pipeline_id, cor_hex, exige_confirmacao_critica')
        .single();

      if (rErr) {
        return NextResponse.json({ error: rErr.message }, { status: 400 });
      }
      stageObj = restored;
    } else {
      const { data: created, error: cErr } = await db
        .from('etapas_kanban')
        .insert({
          nome,
          pipeline_id: pipelineId,
          ordem: maxOrder + 1,
          cor_hex: body?.cor_hex || '#22d3ee',
          exige_confirmacao_critica: exigeConfirmacao,
          eliminado: false,
        })
        .select('id, nome, ordem, pipeline_id, cor_hex, exige_confirmacao_critica')
        .single();

      if (cErr) {
        return NextResponse.json({ error: cErr.message }, { status: 400 });
      }
      stageObj = created;
    }

    await registrarAuditoria(db, {
      usuarioId: session.sub,
      modulo: 'kanban',
      acao: 'create',
      tabelaAfetada: 'etapas_kanban',
      registroId: stageObj?.id,
      dadosNovos: stageObj,
      ipEndereco: ip,
    });

    return NextResponse.json({ stage: stageObj?.nome || nome, stageObject: stageObj }, { status: 201 });
  },
  'kanban',
  'create'
);

export const DELETE = withAuthAndPermission(
  async (request, _context, { session, db }) => {
    const ip = getClientIp(request);
    const { searchParams } = new URL(request.url);
    const stageId = searchParams.get('id') || '';
    const pipelineId = searchParams.get('pipeId') || '';
    if (!stageId || !pipelineId) return NextResponse.json({ error: 'Informe a etapa e o pipe.' }, { status: 400 });

    const { data: stage, error: stageError } = await db.from('etapas_kanban')
      .select('id, nome, pipeline_id').eq('id', stageId).eq('pipeline_id', pipelineId).eq('eliminado', false).maybeSingle();
    if (stageError || !stage) return NextResponse.json({ error: stageError?.message || 'Etapa não encontrada neste pipe.' }, { status: 404 });

    const { data: activeStages, error: stagesError } = await db.from('etapas_kanban')
      .select('id, nome, ordem').eq('pipeline_id', pipelineId).eq('eliminado', false).order('ordem', { ascending: true });
    if (stagesError) return NextResponse.json({ error: stagesError.message }, { status: 400 });
    const remaining = (activeStages || []).filter((item) => item.id !== stage.id);
    if (!remaining.length) return NextResponse.json({ error: 'Cada pipe precisa manter pelo menos uma etapa.' }, { status: 400 });

    const { data: linkedProjects, error: projectsError } = await db.from('projetos').select('id')
      .eq('etapa_id', stage.id).eq('eliminado', false);
    if (projectsError) return NextResponse.json({ error: projectsError.message }, { status: 400 });
    if (linkedProjects?.length) {
      const fallback = remaining[0];
      const { error: moveError } = await db.from('projetos').update({ etapa_id: fallback.id, etapa_nome: fallback.nome, atualizado_em: new Date().toISOString() })
        .eq('etapa_id', stage.id).eq('eliminado', false);
      if (moveError) return NextResponse.json({ error: moveError.message }, { status: 400 });
    }

    const { error: delErr } = await db.from('etapas_kanban').update({ eliminado: true, atualizado_em: new Date().toISOString() }).eq('id', stage.id);
    if (delErr) return NextResponse.json({ error: delErr.message }, { status: 400 });

    await registrarAuditoria(db, {
      usuarioId: session.sub,
      modulo: 'kanban',
      acao: 'delete',
      tabelaAfetada: 'etapas_kanban',
      registroId: stage.id,
      dadosAnteriores: stage,
      dadosNovos: { eliminado: true },
      ipEndereco: ip,
    });

    return NextResponse.json({ success: true, removedStage: stage.nome, stageId: stage.id });
  },
  'kanban',
  'delete'
);

