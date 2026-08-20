import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { getDashboardSummary } from "@/backend/lib/finance";
import { listTransactions } from "@/backend/lib/transactions";
import { buildFinanceWorkbook } from "@/backend/lib/excel";
import * as XLSX from "xlsx";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const month = new URL(request.url).searchParams.get("month");
  const summary = await getDashboardSummary(user.id, month);
  const transactions = await listTransactions(user.id, month);
  const workbook = buildFinanceWorkbook({
    transactions: transactions.map((transaction) => ({
      Data: transaction.date,
      Descricao: transaction.description,
      Categoria: transaction.categoryName,
      Tipo: transaction.transactionType,
      FormaPagamento: transaction.paymentMethod,
      Valor: transaction.amount,
    })),
    summary: {
      rendaTotal: summary.totals.income,
      gastosTotais: summary.totals.expenses,
      saldoFinal: summary.totals.balance,
      saldoEconomizado: summary.totals.savedPercent,
      rendaComprometida: summary.totals.committedPercent,
    },
  });

  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "buffer" });
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename=financeiro-${month ?? "atual"}.xlsx`,
    },
  });
}
