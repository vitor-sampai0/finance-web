import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { prisma } from "@/backend/lib/prisma";
import { GoalsManager } from "@/components/goals/goals-manager";

export default async function MetasPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.settings?.onboardingCompleted) redirect("/questionario");

  const goals = await prisma.financialGoal.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return <GoalsManager initialGoals={goals as never} />;
}
