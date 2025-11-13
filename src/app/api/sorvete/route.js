import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const sorvetes = await prisma.sorvete.findMany();
    return NextResponse.json(sorvetes);
  } catch {
    return NextResponse.json({ erro: 'Erro ao buscar sorvetes' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { sabor, estoque_minimo } = await request.json();
    const sorvete = await prisma.sorvete.create({
      data: { sabor, estoque_minimo: parseInt(estoque_minimo) },
    });
    return NextResponse.json(sorvete);
  } catch {
    return NextResponse.json({ erro: 'Erro ao criar sorvete' }, { status: 500 });
  }
}