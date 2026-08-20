"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type ProfileFormProps = {
  initialUser: { name: string; email: string; avatarUrl?: string | null };
  initialSettings: { theme: string; currency: string; language: string };
};

export function ProfileForm({ initialUser, initialSettings }: ProfileFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialUser.name,
    email: initialUser.email,
    avatarUrl: initialUser.avatarUrl ?? "",
    theme: initialSettings.theme,
    currency: initialSettings.currency,
    language: initialSettings.language,
    currentPassword: "",
    newPassword: "",
  });

  async function saveProfile() {
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) return toast.error(data.message ?? "Não foi possível atualizar o perfil.");
    toast.success("Perfil atualizado.");
    router.refresh();
  }

  async function changePassword() {
    const response = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
    });
    const data = await response.json();
    if (!response.ok) return toast.error(data.message ?? "Não foi possível alterar a senha.");
    toast.success("Senha alterada. Faça login novamente.");
    router.push("/login");
  }

  async function deleteAccount() {
    const response = await fetch("/api/profile", { method: "DELETE" });
    if (!response.ok) return toast.error("Não foi possível excluir a conta.");
    toast.success("Conta excluída.");
    router.push("/register");
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 md:grid-cols-2">
        <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Nome" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        <input value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="E-mail" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        <input value={form.avatarUrl} onChange={(event) => setForm((current) => ({ ...current, avatarUrl: event.target.value }))} placeholder="URL da foto" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800 md:col-span-2" />
        <select value={form.theme} onChange={(event) => setForm((current) => ({ ...current, theme: event.target.value }))} className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800"><option value="system">Sistema</option><option value="light">Claro</option><option value="dark">Escuro</option></select>
        <input value={form.currency} onChange={(event) => setForm((current) => ({ ...current, currency: event.target.value }))} placeholder="BRL" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        <input value={form.language} onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))} placeholder="pt-BR" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
      </section>
      <div className="flex gap-3">
        <button onClick={saveProfile} className="rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-white">Salvar perfil</button>
        <button onClick={deleteAccount} className="rounded-2xl border border-red-200 px-4 py-3 font-semibold text-red-600">Excluir conta</button>
      </div>

      <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 md:grid-cols-2">
        <input value={form.currentPassword} onChange={(event) => setForm((current) => ({ ...current, currentPassword: event.target.value }))} type="password" placeholder="Senha atual" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        <input value={form.newPassword} onChange={(event) => setForm((current) => ({ ...current, newPassword: event.target.value }))} type="password" placeholder="Nova senha" className="rounded-2xl border border-slate-200 bg-transparent px-4 py-3 dark:border-slate-800" />
        <button onClick={changePassword} className="rounded-2xl bg-slate-950 px-4 py-3 font-semibold text-white md:col-span-2 dark:bg-cyan-400 dark:text-slate-950">Alterar senha</button>
      </section>
    </div>
  );
}
