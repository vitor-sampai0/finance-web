import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";

export default async function OnboardingRedirectPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  redirect(user.settings?.onboardingCompleted ? "/dashboard" : "/questionario");
}
