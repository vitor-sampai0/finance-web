"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "./auth-card";

export function RegisterForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(data.message ?? "Não foi possível criar a conta.");
      return;
    }

    toast.success("Conta criada com sucesso.");
    router.push(data.onboardingCompleted ? "/dashboard" : "/questionario");
    router.refresh();
  }

  return (
    <AuthCard title="Criar conta" description="Informe nome, e-mail e senha para começar.">
      <form action={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Nome
          <input name="name" required minLength={2} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          E-mail
          <input name="email" type="email" required className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Senha
          <input name="password" type="password" required minLength={8} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <button disabled={loading} className="flex w-full items-center justify-center rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300" type="submit">
          {loading ? "Criando..." : "Criar conta"}
        </button>
      </form>
    </AuthCard>
  );
}
