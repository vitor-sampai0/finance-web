"use client";

import { useState } from "react";
import { toast } from "sonner";

type Budget = { id: string; categoryId: string; monthlyLimit: number; warningThreshold: number; category: { name: string } };
type Category = { id: string; name: string };

export function BudgetsManager({ initialBudgets, categories }: { initialBudgets: Budget[]; categories: Category[] }) {
  const [budgets, setBudgets] = useState(initialBudgets);
  const [form, setForm] = useState({ categoryId: "", monthlyLimit: "", warningThreshold: "80" });

  async function refresh() {
    const response = await fetch("/api/budgets");
    const data = await response.json();
    if (response.ok) setBudgets(data.budgets);
  }

  async function save() {
    const response = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: form.categoryId, monthlyLimit: Number(form.monthlyLimit), warningThreshold: Number(form.warningThreshold) }),
    });
    const data = await response.json();
    if (!response.ok) return toast.error(data.message ?? "Não foi possível salvar.");
    toast.success("Orçamento salvo.");
    setForm({ categoryId: "", monthlyLimit: "", warningThreshold: "80" });
    await refresh();
  }

  async function remove(id: string) {
    const response = await fetch("/api/budgets", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!response.ok) return toast.error("Não foi possível remover.");
    toast.success("Orçamento removido.");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-4 md:grid-cols-3">
          <select value={form.categoryId} onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800">
            <option value="">Categoria</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <input value={form.monthlyLimit} onChange={(event) => setForm((current) => ({ ...current, monthlyLimit: event.target.value }))} type="number" placeholder="Limite mensal" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input value={form.warningThreshold} onChange={(event) => setForm((current) => ({ ...current, warningThreshold: event.target.value }))} type="number" placeholder="Alerta %" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        </div>
        <button onClick={save} className="mt-4 rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-white">Salvar orçamento</button>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {budgets.map((budget) => (
          <article key={budget.id} className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">{budget.category.name}</h3>
              <button onClick={() => remove(budget.id)} className="text-sm text-red-500">Excluir</button>
            </div>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Limite: R$ {budget.monthlyLimit.toFixed(2)}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Aviso em: {budget.warningThreshold}%</p>
          </article>
        ))}
      </section>
    </div>
  );
}
