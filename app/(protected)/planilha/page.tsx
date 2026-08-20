import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { listTransactions } from "@/backend/lib/transactions";
import { FinanceSheet } from "@/components/spreadsheet/finance-sheet";
import { prisma } from "@/backend/lib/prisma";

export default async function PlanilhaPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.settings?.onboardingCompleted) redirect("/questionario");

  const month = new Date().toISOString().slice(0, 7);
  const [transactions, categories] = await Promise.all([
    listTransactions(user.id, month),
    prisma.category.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
  ]);

  return <FinanceSheet initialTransactions={transactions as never} categories={categories as never} month={month} />;
}
