import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { onboardingSchema } from "@/backend/lib/validation";
import { prisma } from "@/backend/lib/prisma";
import { ensureUserBasics } from "@/backend/lib/user";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = onboardingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const fixedExpenses = parsed.data.fixedExpenses;
  const variableExpenses = parsed.data.variableExpenses;

  await ensureUserBasics(user.id);

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: {
      onboardingCompleted: true,
      onboardingData: parsed.data,
    },
    create: {
      userId: user.id,
      onboardingCompleted: true,
      onboardingData: parsed.data,
    },
  });

  const goalName = parsed.data.objectives.goalName?.trim();
  if (goalName) {
    await prisma.financialGoal.upsert({
      where: { id_userId: { id: `${user.id}-${goalName}`.slice(0, 191), userId: user.id } },
      update: {
        title: goalName,
        targetAmount: parsed.data.objectives.goalTarget,
        currentAmount: 0,
        status: "ACTIVE",
      },
      create: {
        id: `${user.id}-${goalName}`.slice(0, 191),
        userId: user.id,
        title: goalName,
        targetAmount: parsed.data.objectives.goalTarget,
        currentAmount: 0,
        status: "ACTIVE",
      },
    });
  }

  const categoryMap = new Map<string, string>([
    ["rent", "Moradia"],
    ["water", "Contas"],
    ["electricity", "Contas"],
    ["internet", "Assinaturas"],
    ["phone", "Contas"],
    ["food", "Alimentação"],
    ["transport", "Transporte"],
    ["education", "Educação"],
    ["health", "Saúde"],
    ["subscriptions", "Assinaturas"],
    ["others", "Outros"],
    ["leisure", "Lazer"],
    ["purchases", "Compras"],
    ["restaurants", "Alimentação"],
    ["travel", "Lazer"],
    ["games", "Lazer"],
  ]);

  await Promise.all([
    ...Object.entries(fixedExpenses).map(async ([key, value]) => {
      const categoryName = categoryMap.get(key) ?? "Outros";
      const category = await prisma.category.findFirst({ where: { userId: user.id, name: categoryName } });
      if (!category || Number(value || 0) <= 0) return;

      await prisma.budget.upsert({
        where: { userId_categoryId: { userId: user.id, categoryId: category.id } },
        update: { monthlyLimit: Number(value || 0), warningThreshold: 80 },
        create: { userId: user.id, categoryId: category.id, monthlyLimit: Number(value || 0), warningThreshold: 80 },
      });
    }),
    ...Object.entries(variableExpenses).map(async ([key, value]) => {
      const categoryName = categoryMap.get(key) ?? "Outros";
      const category = await prisma.category.findFirst({ where: { userId: user.id, name: categoryName } });
      if (!category || Number(value || 0) <= 0) return;

      await prisma.budget.upsert({
        where: { userId_categoryId: { userId: user.id, categoryId: category.id } },
        update: { monthlyLimit: Number(value || 0), warningThreshold: 80 },
        create: { userId: user.id, categoryId: category.id, monthlyLimit: Number(value || 0), warningThreshold: 80 },
      });
    }),
  ]);

  return NextResponse.json({ message: "Questionário salvo com sucesso." });
}
