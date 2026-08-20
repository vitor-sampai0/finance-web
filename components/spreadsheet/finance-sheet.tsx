"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PencilLine, Plus, Trash2 } from "lucide-react";

type Transaction = {
  id: string;
  transactionType: "INCOME" | "EXPENSE";
  description: string;
  amount: number;
  date: string;
  paymentMethod: string;
  categoryId: string | null;
  categoryName: string | null;
  isFixed: boolean;
  isRecurring: boolean;
};

type Category = { id: string; name: string; type: string };

type FinanceSheetProps = {
  initialTransactions: Transaction[];
  categories: Category[];
  month: string;
};

const emptyForm: {
  id: string;
  transactionType: "INCOME" | "EXPENSE";
  description: string;
  amount: string;
  date: string;
  paymentMethod: string;
  categoryId: string;
  isFixed: boolean;
  isRecurring: boolean;
} = {
  id: "",
  transactionType: "EXPENSE",
  description: "",
  amount: "",
  date: new Date().toISOString().slice(0, 10),
  paymentMethod: "PIX",
  categoryId: "",
  isFixed: false,
  isRecurring: false,
};

export function FinanceSheet({ initialTransactions, categories, month }: FinanceSheetProps) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [form, setForm] = useState(emptyForm);

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.transactionType === "INCOME").reduce((sum, item) => sum + item.amount, 0);
    const expenses = transactions.filter((item) => item.transactionType === "EXPENSE").reduce((sum, item) => sum + item.amount, 0);
    return { income, expenses, balance: income - expenses };
  }, [transactions]);

  async function refresh() {
    const response = await fetch(`/api/transactions?month=${month}`);
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message ?? "Não foi possível atualizar a planilha.");
      return;
    }
    setTransactions(data.transactions);
  }

  async function submit() {
    const response = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: Number(form.amount),
        receivedAt: form.date,
        spentAt: form.date,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message ?? "Não foi possível salvar o lançamento.");
      return;
    }
    toast.success("Lançamento salvo.");
    setForm(emptyForm);
    await refresh();
  }

  async function remove(id: string, transactionType: "INCOME" | "EXPENSE") {
    const response = await fetch("/api/transactions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, transactionType }),
    });
    if (!response.ok) {
      toast.error("Não foi possível excluir.");
      return;
    }
    toast.success("Registro excluído.");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Receitas", value: totals.income },
          { label: "Despesas", value: totals.expenses },
          { label: "Saldo", value: totals.balance },
        ].map((item) => (
          <div key={item.label} className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold">R$ {item.value.toFixed(2)}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
        <h2 className="text-lg font-semibold">Adicionar lançamento</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <select value={form.transactionType} onChange={(event) => setForm((current) => ({ ...current, transactionType: event.target.value as "INCOME" | "EXPENSE" }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800">
            <option value="EXPENSE">Despesa</option>
            <option value="INCOME">Receita</option>
          </select>
          <input value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Descrição" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input type="number" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} placeholder="Valor" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <select value={form.categoryId} onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800">
            <option value="">Categoria</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <select value={form.paymentMethod} onChange={(event) => setForm((current) => ({ ...current, paymentMethod: event.target.value }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800">
            <option value="PIX">PIX</option>
            <option value="CREDIT_CARD">Cartão de crédito</option>
            <option value="DEBIT_CARD">Cartão de débito</option>
            <option value="BANK_TRANSFER">Transferência</option>
            <option value="CASH">Dinheiro</option>
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.isFixed} onChange={(event) => setForm((current) => ({ ...current, isFixed: event.target.checked }))} /> Gasto fixo</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={form.isRecurring} onChange={(event) => setForm((current) => ({ ...current, isRecurring: event.target.checked }))} /> Recorrente</label>
          <button type="button" onClick={submit} className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-white"><Plus size={16} /> Salvar</button>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="border-b border-slate-200 p-5 dark:border-slate-800"><h2 className="text-lg font-semibold">Planilha financeira</h2></div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Data</th>
                <th className="px-5 py-3">Descrição</th>
                <th className="px-5 py-3">Categoria</th>
                <th className="px-5 py-3">Tipo</th>
                <th className="px-5 py-3">Pagamento</th>
                <th className="px-5 py-3">Valor</th>
                <th className="px-5 py-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="border-t border-slate-200 dark:border-slate-800">
                  <td className="px-5 py-4">{new Date(transaction.date).toLocaleDateString("pt-BR")}</td>
                  <td className="px-5 py-4">{transaction.description}</td>
                  <td className="px-5 py-4">{transaction.categoryName ?? "-"}</td>
                  <td className="px-5 py-4">{transaction.transactionType}</td>
                  <td className="px-5 py-4">{transaction.paymentMethod}</td>
                  <td className="px-5 py-4">R$ {transaction.amount.toFixed(2)}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button className="rounded-xl border border-slate-200 p-2 dark:border-slate-800" onClick={() => setForm({ ...form, id: transaction.id, transactionType: transaction.transactionType, description: transaction.description, amount: String(transaction.amount), date: new Date(transaction.date).toISOString().slice(0, 10), paymentMethod: transaction.paymentMethod, categoryId: transaction.categoryId ?? "", isFixed: transaction.isFixed, isRecurring: transaction.isRecurring })}><PencilLine size={14} /></button>
                      <button className="rounded-xl border border-slate-200 p-2 text-red-500 dark:border-slate-800" onClick={() => remove(transaction.id, transaction.transactionType)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <a href={`/api/export?month=${month}`} className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white dark:bg-cyan-400 dark:text-slate-950"><Plus size={16} /> Exportar para Excel</a>
    </div>
  );
}
