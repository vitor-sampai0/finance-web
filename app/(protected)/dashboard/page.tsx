import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { getDashboardSummary } from "@/backend/lib/finance";
import { FinanceDashboard } from "@/components/dashboard/finance-dashboard";

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (!user.settings?.onboardingCompleted) redirect("/questionario");

  const month = new Date().toISOString().slice(0, 7);
  const summary = await getDashboardSummary(user.id, month);

  return <FinanceDashboard initialMonth={month} initialData={summary as never} />;
}
