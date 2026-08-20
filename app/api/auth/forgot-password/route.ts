import { NextResponse } from "next/server";
import { prisma } from "@/backend/lib/prisma";
import { forgotPasswordSchema } from "@/backend/lib/validation";
import { createToken, hashSensitiveValue, normalizeEmail } from "@/backend/lib/security";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json({ message: "Se o e-mail existir, um link de redefinição foi gerado." });
  }

  const token = createToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashSensitiveValue(token),
      expiresAt,
    },
  });

  const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/reset-password/${token}`;

  return NextResponse.json({
    message: "Se o e-mail existir, um link de redefinição foi gerado.",
    resetUrl,
  });
}
