import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { goalSchema } from "@/backend/lib/validation";
import { prisma } from "@/backend/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const goals = await prisma.financialGoal.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ goals });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const goal = await prisma.financialGoal.create({
    data: {
      userId: user.id,
      title: parsed.data.title,
      targetAmount: parsed.data.targetAmount,
      currentAmount: parsed.data.currentAmount,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
      status: parsed.data.status,
    },
  });

  return NextResponse.json({ goal }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success || !body?.id) {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  const goal = await prisma.financialGoal.update({
    where: { id_userId: { id: body.id, userId: user.id } },
    data: {
      title: parsed.data.title,
      targetAmount: parsed.data.targetAmount,
      currentAmount: parsed.data.currentAmount,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
      status: parsed.data.status,
    },
  });

  return NextResponse.json({ goal });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.id) {
    return NextResponse.json({ message: "Informe o identificador." }, { status: 400 });
  }

  await prisma.financialGoal.delete({ where: { id_userId: { id: body.id, userId: user.id } } });
  return NextResponse.json({ message: "Meta removida." });
}
