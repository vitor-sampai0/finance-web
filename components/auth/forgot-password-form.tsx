"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AuthCard } from "./auth-card";

export function ForgotPasswordForm() {
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    const payload = Object.fromEntries(formData.entries());
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(data.message ?? "Não foi possível gerar a redefinição.");
      return;
    }

    setResetUrl(data.resetUrl ?? null);
    toast.success("Verifique a instrução de redefinição.");
  }

  return (
    <AuthCard title="Redefinir senha" description="Receba o link de recuperação e defina uma nova senha.">
      <form action={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          E-mail
          <input name="email" type="email" required className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none ring-0 transition focus:border-cyan-400 dark:border-slate-800 dark:bg-slate-900" />
        </label>
        <button disabled={loading} className="flex w-full items-center justify-center rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300" type="submit">
          {loading ? "Gerando..." : "Gerar link"}
        </button>
      </form>
      {resetUrl ? <p className="mt-4 break-all rounded-2xl border border-cyan-200 bg-cyan-50 p-3 text-sm text-cyan-900 dark:border-cyan-900 dark:bg-cyan-950 dark:text-cyan-100">{resetUrl}</p> : null}
    </AuthCard>
  );
}
