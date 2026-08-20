import { NextResponse } from "next/server";
import { prisma } from "@/backend/lib/prisma";
import { loginSchema } from "@/backend/lib/validation";
import { normalizeEmail, safeUser, verifyPassword } from "@/backend/lib/security";
import { applySessionCookie, createUserSession } from "@/backend/lib/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const user = await prisma.user.findUnique({
    where: { email },
    include: { settings: true, categories: true, budgets: true, financialGoals: true },
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
  }

  const session = await createUserSession(user.id);
  const response = NextResponse.json(
    {
      user: safeUser(user),
      onboardingCompleted: Boolean(user.settings?.onboardingCompleted),
      needsOnboarding: !user.settings?.onboardingCompleted,
    },
    { status: 200 },
  );
  applySessionCookie(response, session.token, session.expiresAt);
  return response;
}
