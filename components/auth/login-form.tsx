"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "./auth-card";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(data.message ?? "Falha ao entrar.");
      return;
    }

    toast.success("Login realizado com sucesso.");
    router.push(data.needsOnboarding ? "/questionario" : searchParams.get("next") ?? "/dashboard");
    router.refresh();
  }

  return (
    <AuthCard title="Entrar" description="Acesse sua conta com e-mail e senha.">
      <form action={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          E-mail
          <input name="email" type="email" required className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Senha
          <input name="password" type="password" required minLength={8} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <button disabled={loading} className="flex w-full items-center justify-center rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300" type="submit">
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <div className="mt-4 flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-cyan-600 dark:text-cyan-300">Esqueci a senha</Link>
        <Link href="/register" className="text-slate-500 dark:text-slate-400">Criar conta</Link>
      </div>
    </AuthCard>
  );
}
