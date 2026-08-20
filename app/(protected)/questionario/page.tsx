import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";

export default async function QuestionarioPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  if (user.settings?.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <OnboardingWizard userName={user.name} />;
}
