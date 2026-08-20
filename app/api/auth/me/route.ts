import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { safeUser } from "@/backend/lib/security";

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  return NextResponse.json({
    user: safeUser(user),
    settings: user.settings,
    categories: user.categories,
    budgets: user.budgets,
    financialGoals: user.financialGoals,
    onboardingCompleted: Boolean(user.settings?.onboardingCompleted),
  });
}
