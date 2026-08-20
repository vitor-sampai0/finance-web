"use client";

import { useEffect, useState, startTransition } from "react";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type DashboardData = {
  month: string;
  totals: {
    income: number;
    expenses: number;
    balance: number;
    investedOrSaved: number;
    committedPercent: number;
    savedPercent: number;
    fixedExpenses: number;
    variableExpenses: number;
  };
  categoryBreakdown: Array<{ id: string; label: string; amount: number }>;
  monthlyHistory: Array<{ month: string; label: string; income: number; expenses: number; balance: number }>;
  budgets: Array<{ id: string; category: string; spent: number; limit: number; usage: number; status: string }>;
  goals: Array<{ id: string; title: string; targetAmount: number; currentAmount: number; deadline: string | null; status: string; monthlyNeed: number }>;
  alerts: string[];
  recommendations: string[];
  compare: { previousBalance: number; balanceGrowth: number; previousMonth: string };
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);
}

type DashboardProps = {
  initialMonth: string;
  initialData: DashboardData;
};

export function FinanceDashboard({ initialMonth, initialData }: DashboardProps) {
  const [month, setMonth] = useState(initialMonth);
  const [data, setData] = useState<DashboardData>(initialData);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (month === data.month) return;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      const response = await fetch(`/api/dashboard?month=${month}`, { signal: controller.signal });
      const nextData = await response.json();
      setLoading(false);

      if (!response.ok) {
        toast.error(nextData.message ?? "Não foi possível carregar o painel.");
        return;
      }

      setData(nextData);
    }

    startTransition(() => {
      void load();
    });

    return () => controller.abort();
  }, [data.month, month]);

  const pieColors = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Mês ativo</p>
          <h2 className="text-2xl font-semibold capitalize">{month}</h2>
        </div>
        <div className="flex items-center gap-2">
          <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 text-sm dark:border-slate-800" />
          <a href={`/api/export?month=${month}`} className="rounded-2xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-white">Exportar para Excel</a>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Renda total", value: formatCurrency(data.totals.income) },
          { label: "Gastos totais", value: formatCurrency(data.totals.expenses) },
          { label: "Saldo disponível", value: formatCurrency(data.totals.balance) },
          { label: "Guardado / investido", value: formatCurrency(data.totals.investedOrSaved) },
        ].map((card) => (
          <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
            <p className="mt-3 text-2xl font-semibold">{card.value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 xl:col-span-2 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-lg font-semibold">Receitas x despesas</h3>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                <Legend />
                <Bar dataKey="income" fill="#22c55e" name="Receita" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" name="Despesas" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-lg font-semibold">Gastos por categoria</h3>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.categoryBreakdown} dataKey="amount" nameKey="label" innerRadius={60} outerRadius={110} paddingAngle={4}>
                  {data.categoryBreakdown.map((entry, index) => (
                    <Cell key={entry.id} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-lg font-semibold">Evolução financeira</h3>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
                <Legend />
                <Line type="monotone" dataKey="balance" stroke="#0ea5e9" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-lg font-semibold">Alertas e recomendações</h3>
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {data.alerts.map((item) => <p key={item} className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-900">{item}</p>)}
            {data.recommendations.map((item) => <p key={item} className="rounded-2xl bg-cyan-50 p-3 text-cyan-900 dark:bg-cyan-950/50 dark:text-cyan-100">{item}</p>)}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-lg font-semibold">Orçamentos</h3>
          <div className="mt-4 space-y-3">
            {data.budgets.map((budget) => (
              <div key={budget.id} className="space-y-2 rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center justify-between text-sm">
                  <span>{budget.category}</span>
                  <span className={budget.status === "EXCEEDED" ? "text-red-500" : budget.status === "WARNING" ? "text-amber-500" : "text-emerald-500"}>{budget.usage.toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className={`h-2 rounded-full ${budget.status === "EXCEEDED" ? "bg-red-500" : budget.status === "WARNING" ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${Math.min(100, budget.usage)}%` }} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{formatCurrency(budget.spent)} de {formatCurrency(budget.limit)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 xl:col-span-2">
          <h3 className="text-lg font-semibold">Metas</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.goals.map((goal) => {
              const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
              return (
                <article key={goal.id} className="rounded-3xl border border-slate-200 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{goal.status}</p>
                      <h4 className="text-lg font-semibold">{goal.title}</h4>
                    </div>
                    <span className="text-sm font-semibold text-cyan-600 dark:text-cyan-300">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${Math.min(100, progress)}%` }} />
                  </div>
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{formatCurrency(goal.currentAmount)} de {formatCurrency(goal.targetAmount)}</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Guardar por mês: {formatCurrency(goal.monthlyNeed)}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      {loading ? <p className="text-sm text-slate-500 dark:text-slate-400">Atualizando dados...</p> : null}
    </div>
  );
}
