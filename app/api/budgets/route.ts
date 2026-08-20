import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { budgetSchema } from "@/backend/lib/validation";
import { prisma } from "@/backend/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const budgets = await prisma.budget.findMany({ where: { userId: user.id }, include: { category: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ budgets });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = budgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const budget = await prisma.budget.upsert({
    where: { userId_categoryId: { userId: user.id, categoryId: parsed.data.categoryId } },
    update: { monthlyLimit: parsed.data.monthlyLimit, warningThreshold: parsed.data.warningThreshold },
    create: { userId: user.id, categoryId: parsed.data.categoryId, monthlyLimit: parsed.data.monthlyLimit, warningThreshold: parsed.data.warningThreshold },
  });

  return NextResponse.json({ budget }, { status: 201 });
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

  await prisma.budget.delete({ where: { id_userId: { id: body.id, userId: user.id } } });
  return NextResponse.json({ message: "Orçamento removido." });
}
