import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const calcularEstoque = (movimentacoes) =>
  movimentacoes.reduce(
    (total, m) => total + (m.tipo === 'entrada' ? m.quantidade : -m.quantidade),
    0,
  );

export async function GET() {
  try {
    const sorvetes = await prisma.sorvete.findMany({ include: { movimentacao: true } });
    return NextResponse.json({
      sorvetes: sorvetes.map((l) => ({
        id: l.id,
        sabor: l.sabor,
        estoque_minimo: l.estoque_minimo,
        estoque_atual: calcularEstoque(l.movimentacao),
      })),
    });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao buscar estoque' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { sorvete_id, usuario_id, tipo, quantidade, data_movimentacao } = await request.json();
    const sorvete = await prisma.sorvete.findUnique({
      where: { id: parseInt(sorvete_id) },
      include: { movimentacao: true },
    });

    await prisma.movimentacao.create({
      data: {
        sorveteId: parseInt(sorvete_id),
        usuarioId: parseInt(usuario_id),
        tipo,
        quantidade: parseInt(quantidade),
        ...(data_movimentacao && { data: new Date(data_movimentacao) }),
      },
    });

    const estoqueAtual =
      calcularEstoque(sorvete.movimentacao) +
      (tipo === 'entrada' ? parseInt(quantidade) : -parseInt(quantidade));
    const alerta = tipo === 'saida' && estoqueAtual < sorvete.estoque_minimo;

    return NextResponse.json({ sucesso: true, estoqueAtual, alerta });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao registrar movimentação' }, { status: 500 });
  }
}