import { NextResponse } from "next/server";
import { getSessionUser, destroyCurrentSession, clearSessionCookie } from "@/backend/lib/session";
import { prisma } from "@/backend/lib/prisma";
import { hashPassword, verifyPassword } from "@/backend/lib/security";
import { z } from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !(await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash))) {
    return NextResponse.json({ message: "Senha atual incorreta." }, { status: 400 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });

  await destroyCurrentSession();
  const response = NextResponse.json({ message: "Senha alterada. Entre novamente." });
  clearSessionCookie(response);
  return response;
}
