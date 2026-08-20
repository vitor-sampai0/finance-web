import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { profileSchema } from "@/backend/lib/validation";
import { normalizeEmail } from "@/backend/lib/security";
import { prisma } from "@/backend/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  return NextResponse.json({ user, settings: user.settings });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      email: normalizeEmail(parsed.data.email),
      avatarUrl: parsed.data.avatarUrl ?? null,
    },
  });

  await prisma.userSettings.upsert({
    where: { userId: user.id },
    update: {
      theme: parsed.data.theme,
      currency: parsed.data.currency,
      language: parsed.data.language,
    },
    create: {
      userId: user.id,
      theme: parsed.data.theme,
      currency: parsed.data.currency,
      language: parsed.data.language,
    },
  });

  return NextResponse.json({ user: updatedUser });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  await prisma.user.delete({ where: { id: user.id } });
  return NextResponse.json({ message: "Conta removida." });
}
