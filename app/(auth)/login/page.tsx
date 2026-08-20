import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="grid w-full max-w-6xl gap-6 rounded-[2rem] border border-white/10 bg-white/95 p-4 shadow-2xl shadow-slate-950/25 backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr] dark:bg-slate-950/90">
        <section className="rounded-[1.75rem] bg-slate-950 p-8 text-white">
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-300">
            Acesso seguro
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">
            Entre para acompanhar seu dinheiro em tempo real.
          </h1>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            O login usa sessão HttpOnly, separa os dados de cada usuário e
            libera automaticamente o onboarding quando necessário.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <p>• Dashboard com métricas e gráficos reais.</p>
            <p>• Planilha editável com autosalvamento.</p>
            <p>• Metas, orçamentos e alertas.</p>
          </div>
        </section>
        <section className="flex items-center justify-center p-2 sm:p-6">
          <div className="w-full max-w-md">
            <div className="mb-6 text-sm text-slate-500 dark:text-slate-400">
              Não tem conta?{" "}
              <Link
                href="/register"
                className="font-semibold text-cyan-600 dark:text-cyan-300"
              >
                Criar agora
              </Link>
            </div>
            <Suspense
              fallback={
                <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              }
            >
              <LoginForm />
            </Suspense>
            <div className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
              <Link
                href="/forgot-password"
                className="font-medium text-cyan-600 dark:text-cyan-300"
              >
                Esqueci minha senha
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
