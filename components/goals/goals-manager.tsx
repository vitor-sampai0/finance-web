"use client";

import { useState } from "react";
import { toast } from "sonner";

type Goal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string | null;
  status: string;
};

export function GoalsManager({ initialGoals }: { initialGoals: Goal[] }) {
  const [goals, setGoals] = useState(initialGoals);
  const [form, setForm] = useState({ title: "", targetAmount: "", currentAmount: "", deadline: "", status: "ACTIVE" });

  async function refresh() {
    const response = await fetch("/api/goals");
    const data = await response.json();
    if (response.ok) setGoals(data.goals);
  }

  async function save() {
    const response = await fetch("/api/goals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, targetAmount: Number(form.targetAmount), currentAmount: Number(form.currentAmount), deadline: form.deadline || null }),
    });
    const data = await response.json();
    if (!response.ok) return toast.error(data.message ?? "Não foi possível salvar.");
    toast.success("Meta salva.");
    setForm({ title: "", targetAmount: "", currentAmount: "", deadline: "", status: "ACTIVE" });
    await refresh();
  }

  async function remove(id: string) {
    const response = await fetch("/api/goals", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!response.ok) return toast.error("Não foi possível remover.");
    toast.success("Meta removida.");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="Nome da meta" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input value={form.targetAmount} onChange={(event) => setForm((current) => ({ ...current, targetAmount: event.target.value }))} placeholder="Valor desejado" type="number" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input value={form.currentAmount} onChange={(event) => setForm((current) => ({ ...current, currentAmount: event.target.value }))} placeholder="Valor atual" type="number" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <input value={form.deadline} onChange={(event) => setForm((current) => ({ ...current, deadline: event.target.value }))} type="date" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
          <button onClick={save} className="rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-white">Salvar</button>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((goal) => {
          const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
          return (
            <article key={goal.id} className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{goal.status}</p>
                  <h3 className="text-lg font-semibold">{goal.title}</h3>
                </div>
                <button onClick={() => remove(goal.id)} className="text-sm text-red-500">Excluir</button>
              </div>
              <div className="mt-4 h-2 rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded-full bg-cyan-500" style={{ width: `${Math.min(100, progress)}%` }} /></div>
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">R$ {goal.currentAmount.toFixed(2)} de R$ {goal.targetAmount.toFixed(2)}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Prazo: {goal.deadline ? new Date(goal.deadline).toLocaleDateString("pt-BR") : "-"}</p>
            </article>
          );
        })}
      </section>
    </div>
  );
}
