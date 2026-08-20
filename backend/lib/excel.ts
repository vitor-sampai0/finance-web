import * as XLSX from "xlsx";

type ExportInput = {
  transactions: Array<Record<string, unknown>>;
  summary: Record<string, unknown>;
};

export function buildFinanceWorkbook({ transactions, summary }: ExportInput) {
  const worksheetTransactions = XLSX.utils.json_to_sheet(transactions);
  const worksheetSummary = XLSX.utils.json_to_sheet([summary]);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheetTransactions, "Lancamentos");
  XLSX.utils.book_append_sheet(workbook, worksheetSummary, "Resumo");

  return workbook;
}
