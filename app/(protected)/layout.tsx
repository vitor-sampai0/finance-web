import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { AppShell } from "@/components/app-shell";

export default async function ProtectedLayout({ children }: LayoutProps<"/">) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return <AppShell userName={user.name}>{children}</AppShell>;
}
