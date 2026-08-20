import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ResetPasswordPage({ params }: PageProps) {
  const { token } = await params;

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center p-4">
      <div className="w-full rounded-[2rem] border border-white/10 bg-white/95 p-6 shadow-2xl shadow-slate-950/25 backdrop-blur-xl dark:bg-slate-950/90 sm:p-8">
        <p className="text-sm text-slate-500 dark:text-slate-400"><Link href="/login" className="font-semibold text-cyan-600 dark:text-cyan-300">Voltar para login</Link></p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Definir nova senha</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Escolha uma nova senha segura para sua conta.</p>
        <div className="mt-8 max-w-xl">
          <ResetPasswordForm token={token} />
        </div>
      </div>
    </div>
  );
}
