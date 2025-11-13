import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const sorvete = await prisma.sorvete.update({
      where: { id: parseInt(id) },
      data: await request.json(),
    });
    return NextResponse.json(sorvete);
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao atualizar sorvete' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await prisma.sorvete.delete({ where: { id: parseInt(id) } });
    return NextResponse.json({ sucesso: true });
  } catch (error) {
    return NextResponse.json({ erro: 'Erro ao deletar sorvete' }, { status: 500 });
  }
}