import { NextResponse } from "next/server";
import { TransactionType } from "@prisma/client";
import { getSessionUser } from "@/backend/lib/session";
import { expenseSchema, incomeSchema } from "@/backend/lib/validation";
import { deleteTransaction, listTransactions, saveTransaction } from "@/backend/lib/transactions";

async function upsertTransaction(request: Request, userId: string) {
  const body = await request.json().catch(() => null);
  const transactionType = body?.transactionType as TransactionType | undefined;

  if (transactionType === TransactionType.INCOME) {
    const parsed = incomeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
    }

    const transaction = await saveTransaction(userId, {
      id: parsed.data.id,
      transactionType,
      categoryId: parsed.data.categoryId,
      description: parsed.data.description,
      amount: parsed.data.amount,
      date: parsed.data.receivedAt,
      paymentMethod: parsed.data.paymentMethod,
      isRecurring: parsed.data.isRecurring,
    });

    return NextResponse.json({ transaction });
  }

  if (transactionType === TransactionType.EXPENSE) {
    const parsed = expenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Dados inválidos.", issues: parsed.error.flatten() }, { status: 400 });
    }

    const transaction = await saveTransaction(userId, {
      id: parsed.data.id,
      transactionType,
      categoryId: parsed.data.categoryId,
      description: parsed.data.description,
      amount: parsed.data.amount,
      date: parsed.data.spentAt,
      paymentMethod: parsed.data.paymentMethod,
      isFixed: parsed.data.isFixed,
    });

    return NextResponse.json({ transaction });
  }

  return NextResponse.json({ message: "Tipo de transação inválido." }, { status: 400 });
}

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const url = new URL(request.url);
  const month = url.searchParams.get("month");
  const transactions = await listTransactions(user.id, month);
  return NextResponse.json({ transactions });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  return upsertTransaction(request, user.id);
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  return upsertTransaction(request, user.id);
}

export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const transactionType = body?.transactionType as TransactionType | undefined;
  const id = body?.id as string | undefined;

  if (!transactionType || !id) {
    return NextResponse.json({ message: "Informe o identificador e o tipo." }, { status: 400 });
  }

  await deleteTransaction(user.id, transactionType, id);
  return NextResponse.json({ message: "Registro removido." });
}
