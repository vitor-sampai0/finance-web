"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PiggyBank,
  Sheet,
  Target,
  UserCircle,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/planilha", label: "Planilha", icon: Sheet },
  { href: "/metas", label: "Metas", icon: Target },
  { href: "/orcamentos", label: "Orçamentos", icon: PiggyBank },
  { href: "/perfil", label: "Perfil", icon: UserCircle },
];

type AppShellProps = {
  userName: string;
  children: React.ReactNode;
};

export function AppShell({ userName, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) {
      toast.error("Não foi possível sair agora.");
      return;
    }

    toast.success("Sessão encerrada.");
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.09),_transparent_30%),linear-gradient(180deg,_rgba(248,250,252,1),_rgba(241,245,249,1))] text-slate-900 dark:bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.12),_transparent_30%),linear-gradient(180deg,_#020617,_#0f172a)] dark:text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-4 p-3 sm:p-4 lg:p-6">
        <aside className={`fixed inset-y-0 left-0 z-40 w-80 border-r border-slate-200/80 bg-white/95 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-xl transition-transform dark:border-slate-800 dark:bg-slate-950/90 lg:sticky lg:top-6 lg:block lg:h-[calc(100vh-3rem)] lg:rounded-[2rem] ${menuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-cyan-600 dark:text-cyan-300">Finance</p>
              <h2 className="mt-1 text-xl font-semibold">Olá, {userName}</h2>
            </div>
            <button className="lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">
              <Menu size={20} />
            </button>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${active ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
              <Wallet size={18} />
              Acesso seguro
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Seus dados ficam separados por usuário com sessão HttpOnly e proteção de rotas.
            </p>
          </div>

          <div className="mt-auto pt-6">
            <div className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Tema</p>
                <p className="mt-1 text-sm font-medium">Claro / escuro</p>
              </div>
              <ThemeToggle />
            </div>
            <button
              type="button"
              onClick={logout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4 lg:gap-6">
          <header className="sticky top-3 z-30 rounded-[1.5rem] border border-slate-200/80 bg-white/90 px-4 py-3 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80 lg:top-6">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                onClick={() => setMenuOpen(true)}
                aria-label="Abrir menu"
              >
                <Menu size={18} />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">Controle financeiro pessoal</p>
                <h1 className="truncate text-lg font-semibold">{navItems.find((item) => item.href === pathname)?.label ?? "Finance"}</h1>
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                  {new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
                </div>
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 pb-24 lg:pb-6">{children}</main>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-2 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:hidden dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto grid max-w-3xl grid-cols-5 gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-medium ${active ? "bg-cyan-500 text-white" : "text-slate-500 dark:text-slate-400"}`}>
                <item.icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
