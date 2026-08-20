import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { prisma } from "@/backend/lib/prisma";
import { BudgetsManager } from "@/components/budgets/budgets-manager";

export default async function OrcamentosPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.settings?.onboardingCompleted) redirect("/questionario");

  const [budgets, categories] = await Promise.all([
    prisma.budget.findMany({ where: { userId: user.id }, include: { category: true }, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ where: { userId: user.id }, orderBy: { name: "asc" } }),
  ]);

  return <BudgetsManager initialBudgets={budgets as never} categories={categories as never} />;
}
