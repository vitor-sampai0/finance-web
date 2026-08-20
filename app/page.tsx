import Link from "next/link";
import { ArrowRight, BarChart3, ShieldCheck, Smartphone, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,_#08111f_0%,_#0d1727_40%,_#f7fafc_40%,_#f7fafc_100%)] text-slate-950 dark:bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.22),_transparent_34%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_30%),linear-gradient(180deg,_#020617_0%,_#0f172a_44%,_#020617_100%)] dark:text-slate-50">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/8 px-4 py-4 shadow-2xl shadow-slate-950/20 backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/90">Finance Web Site</p>
            <h1 className="mt-1 text-lg font-semibold text-white">Controle financeiro pessoal</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/90 transition hover:bg-white/10">
              Entrar
            </Link>
            <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300">
              Criar conta
              <ArrowRight size={16} />
            </Link>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 py-12 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
          <section className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-medium text-cyan-100">
              <Sparkles size={16} />
              Dashboard, planilha, metas e alertas em um só lugar
            </span>
            <h2 className="mt-6 text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
              Entenda seu dinheiro sem planilhas confusas.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200/90 sm:text-xl">
              Cadastre-se, responda um questionário financeiro guiado e acompanhe receitas, despesas, metas e orçamento com gráficos reais, exportação para Excel e organização por mês.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-slate-950 transition hover:bg-cyan-100">
                Começar agora
                <ArrowRight size={16} />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full border border-white/15 px-6 font-semibold text-white transition hover:bg-white/10">
                Já tenho conta
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { icon: BarChart3, title: "Gráficos vivos", text: "Acompanhe receitas, despesas e saldo mês a mês." },
                { icon: ShieldCheck, title: "Conta segura", text: "Senha com hash, sessão persistente e rotas protegidas." },
                { icon: Smartphone, title: "Mobile first", text: "Funciona bem no computador e no celular." },
              ].map((item) => (
                <article key={item.title} className="rounded-3xl border border-white/10 bg-white/7 p-5 text-white shadow-lg backdrop-blur-md">
                  <item.icon className="text-cyan-300" size={22} />
                  <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-200/85">{item.text}</p>
                </article>
              ))}
            </div>
          </section>

          <aside className="relative">
            <div className="absolute inset-0 -z-10 rounded-[2rem] bg-cyan-400/10 blur-3xl" />
            <div className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-2xl dark:bg-slate-900/70">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">Resumo de exemplo</p>
                  <h3 className="mt-1 text-xl font-semibold text-white">Painel financeiro</h3>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">+12,4%</span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Renda", value: "R$ 12.000" },
                  { label: "Gastos", value: "R$ 6.480" },
                  { label: "Saldo", value: "R$ 5.520" },
                  { label: "Economia", value: "46%" },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{metric.label}</p>
                    <p className="mt-3 text-2xl font-semibold text-white">{metric.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-cyan-400/15 to-emerald-400/10 p-4 text-sm leading-6 text-slate-200">
                O sistema já inclui autenticação, questionário de entrada, dashboard, planilha editável, metas, orçamentos, alertas e exportação Excel com dados do usuário.
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
