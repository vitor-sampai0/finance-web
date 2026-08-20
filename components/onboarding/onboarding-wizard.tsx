"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";

const steps = ["Renda", "Gastos fixos", "Gastos variáveis", "Objetivos", "Resumo"] as const;

type OnboardingWizardProps = {
  userName: string;
};

type FormState = {
  monthlyIncome: string;
  hasOtherIncome: boolean;
  otherIncomeAverage: string;
  fixedExpenses: Record<string, string>;
  variableExpenses: Record<string, string>;
  objectives: {
    savePerMonth: string;
    debtAmount: string;
    goalName: string;
    goalTarget: string;
    goalMonths: string;
  };
};

const fixedExpenseFields = ["rent", "water", "electricity", "internet", "phone", "food", "transport", "education", "health", "subscriptions", "others"] as const;
const variableExpenseFields = ["leisure", "purchases", "restaurants", "travel", "games", "others"] as const;

export function OnboardingWizard({ userName }: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>({
    monthlyIncome: "",
    hasOtherIncome: false,
    otherIncomeAverage: "",
    fixedExpenses: Object.fromEntries(fixedExpenseFields.map((field) => [field, ""])),
    variableExpenses: Object.fromEntries(variableExpenseFields.map((field) => [field, ""])),
    objectives: {
      savePerMonth: "",
      debtAmount: "",
      goalName: "",
      goalTarget: "",
      goalMonths: "12",
    },
  });

  const summary = useMemo(() => {
    const fixedTotal = Object.values(form.fixedExpenses).reduce((sum, value) => sum + Number(value || 0), 0);
    const variableTotal = Object.values(form.variableExpenses).reduce((sum, value) => sum + Number(value || 0), 0);
    const income = Number(form.monthlyIncome || 0) + (form.hasOtherIncome ? Number(form.otherIncomeAverage || 0) : 0);
    const objectives = Number(form.objectives.goalTarget || 0);

    return { fixedTotal, variableTotal, income, objectives };
  }, [form]);

  function setField(section: keyof FormState, key: string, value: string | boolean) {
    setForm((current) => {
      if (section === "objectives") {
        return { ...current, objectives: { ...current.objectives, [key]: value as string } };
      }

      if (section === "fixedExpenses" || section === "variableExpenses") {
        return { ...current, [section]: { ...(current[section] as Record<string, string>), [key]: value as string } };
      }

      return { ...current, [section]: value as never };
    });
  }

  async function saveOnboarding() {
    setSaving(true);
    const response = await fetch("/api/settings/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      toast.error(data.message ?? "Não foi possível salvar o questionário.");
      return;
    }

    toast.success("Questionário salvo.");
    router.push("/dashboard");
    router.refresh();
  }

  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-950 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm text-cyan-600 dark:text-cyan-300">Primeiro acesso</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Olá, {userName}. Vamos configurar sua vida financeira.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">Responda às etapas abaixo para personalizar dashboard, metas, orçamento e alertas.</p>
          </div>
          <div className="min-w-56 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span>Progresso</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-2 rounded-full bg-cyan-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {steps.map((label, index) => (
            <button key={label} type="button" onClick={() => setStep(index)} className={`rounded-full px-4 py-2 text-sm font-medium ${step === index ? "bg-cyan-500 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-300"}`}>
              {label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-8">
          {step === 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium">Quanto você recebe por mês?
                <input type="number" min="0" value={form.monthlyIncome} onChange={(event) => setField("monthlyIncome", "", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
              <label className="block text-sm font-medium">Possui outras fontes de renda?
                <select value={String(form.hasOtherIncome)} onChange={(event) => setField("hasOtherIncome", "", event.target.value === "true")} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800">
                  <option value="false">Não</option>
                  <option value="true">Sim</option>
                </select>
              </label>
              {form.hasOtherIncome ? (
                <label className="block text-sm font-medium md:col-span-2">Qual a média dessas outras rendas?
                  <input type="number" min="0" value={form.otherIncomeAverage} onChange={(event) => setField("otherIncomeAverage", "", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
                </label>
              ) : null}
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {fixedExpenseFields.map((field) => (
                <label key={field} className="block text-sm font-medium capitalize">{field}
                  <input type="number" min="0" value={form.fixedExpenses[field]} onChange={(event) => setField("fixedExpenses", field, event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
                </label>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {variableExpenseFields.map((field) => (
                <label key={field} className="block text-sm font-medium capitalize">{field}
                  <input type="number" min="0" value={form.variableExpenses[field]} onChange={(event) => setField("variableExpenses", field, event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
                </label>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm font-medium">Quanto deseja guardar por mês?
                <input type="number" min="0" value={form.objectives.savePerMonth} onChange={(event) => setField("objectives", "savePerMonth", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
              <label className="block text-sm font-medium">Possui alguma dívida?
                <input type="number" min="0" value={form.objectives.debtAmount} onChange={(event) => setField("objectives", "debtAmount", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
              <label className="block text-sm font-medium">Nome da meta financeira
                <input value={form.objectives.goalName} onChange={(event) => setField("objectives", "goalName", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
              <label className="block text-sm font-medium">Quanto pretende juntar?
                <input type="number" min="0" value={form.objectives.goalTarget} onChange={(event) => setField("objectives", "goalTarget", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
              <label className="block text-sm font-medium">Em quanto tempo? (meses)
                <input type="number" min="1" value={form.objectives.goalMonths} onChange={(event) => setField("objectives", "goalMonths", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl border border-slate-200 p-5 dark:border-slate-800">
                <h2 className="text-lg font-semibold">Resumo</h2>
                <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <p>Renda estimada: R$ {summary.income.toFixed(2)}</p>
                  <p>Gastos fixos: R$ {summary.fixedTotal.toFixed(2)}</p>
                  <p>Gastos variáveis: R$ {summary.variableTotal.toFixed(2)}</p>
                  <p>Meta principal: {form.objectives.goalName || "-"}</p>
                </div>
              </div>
              <div className="rounded-3xl border border-cyan-200 bg-cyan-50 p-5 dark:border-cyan-900 dark:bg-cyan-950/40">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-cyan-900 dark:text-cyan-100"><CheckCircle2 size={18} /> Confirme e conclua</h2>
                <p className="mt-3 text-sm leading-6 text-cyan-900/80 dark:text-cyan-100/80">Se precisar, volte uma etapa e edite as informações antes de salvar.</p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <button type="button" disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium disabled:opacity-40 dark:border-slate-800">
            <ChevronLeft size={16} /> Voltar
          </button>
          {step < steps.length - 1 ? (
            <button type="button" onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))} className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-white">
              Avançar <ChevronRight size={16} />
            </button>
          ) : (
            <button type="button" onClick={saveOnboarding} disabled={saving} className="inline-flex items-center gap-2 rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {saving ? "Salvando..." : "Concluir questionário"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
