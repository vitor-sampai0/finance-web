import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="grid w-full max-w-6xl gap-6 rounded-[2rem] border border-white/10 bg-white/95 p-4 shadow-2xl shadow-slate-950/25 backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr] dark:bg-slate-950/90">
        <section className="rounded-[1.75rem] bg-gradient-to-br from-cyan-500 to-emerald-500 p-8 text-slate-950">
          <p className="text-xs uppercase tracking-[0.35em] text-slate-950/70">Primeiro passo</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight">Crie sua conta e organize sua vida financeira.</h1>
          <p className="mt-4 text-sm leading-7 text-slate-900/85">Após o cadastro, você passa por um questionário guiado para calibrar renda, gastos, metas e orçamento.</p>
          <div className="mt-8 space-y-3 text-sm text-slate-900/80">
            <p>• Conta isolada por usuário.</p>
            <p>• Dados protegidos com hash e sessão segura.</p>
            <p>• Fluxo completo: cadastro, onboarding e dashboard.</p>
          </div>
        </section>
        <section className="flex items-center justify-center p-2 sm:p-6">
          <div className="w-full max-w-md">
            <div className="mb-6 text-sm text-slate-500 dark:text-slate-400">
              Já possui conta? <Link href="/login" className="font-semibold text-cyan-600 dark:text-cyan-300">Entrar</Link>
            </div>
            <RegisterForm />
          </div>
        </section>
      </div>
    </div>
  );
}
