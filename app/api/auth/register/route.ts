import { NextResponse } from "next/server";
import { prisma } from "@/backend/lib/prisma";
import { registerSchema } from "@/backend/lib/validation";
import { hashPassword, normalizeEmail, safeUser } from "@/backend/lib/security";
import { createUserSession, applySessionCookie } from "@/backend/lib/session";
import { ensureUserBasics } from "@/backend/lib/user";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    return NextResponse.json({ message: "Este e-mail já está cadastrado." }, { status: 409 });
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      passwordHash: await hashPassword(parsed.data.password),
      settings: { create: { onboardingCompleted: false } },
    },
    include: { settings: true },
  });

  await ensureUserBasics(user.id);

  const session = await createUserSession(user.id);
  const response = NextResponse.json({ user: safeUser(user), onboardingCompleted: false }, { status: 201 });
  applySessionCookie(response, session.token, session.expiresAt);
  return response;
}
