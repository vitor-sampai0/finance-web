import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { categorySchema } from "@/backend/lib/validation";
import { prisma } from "@/backend/lib/prisma";
import { slugify } from "@/backend/lib/security";
import { z } from "zod";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const categories = await prisma.category.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { name: "asc" }],
  });

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const category = await prisma.category.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
      type: parsed.data.type,
      color: parsed.data.color,
      icon: parsed.data.icon,
      isDefault: false,
    },
  });

  return NextResponse.json({ category }, { status: 201 });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = z
    .object({
      id: z.string().min(1),
      name: z.string().min(2).optional(),
      type: z.enum(["INCOME", "EXPENSE", "BOTH"]).optional(),
      color: z.string().optional(),
      icon: z.string().optional(),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  const category = await prisma.category.update({
    where: { id_userId: { id: parsed.data.id, userId: user.id } },
    data: {
      name: parsed.data.name,
      slug: parsed.data.name ? slugify(parsed.data.name) : undefined,
      type: parsed.data.type,
      color: parsed.data.color,
      icon: parsed.data.icon,
    },
  });

  return NextResponse.json({ category });
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.id) {
    return NextResponse.json({ message: "Informe o identificador." }, { status: 400 });
  }

  await prisma.category.delete({
    where: { id_userId: { id: body.id, userId: user.id } },
  });

  return NextResponse.json({ message: "Categoria removida." });
}
