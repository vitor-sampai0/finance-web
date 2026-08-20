import { redirect } from "next/navigation";
import { getSessionUser } from "@/backend/lib/session";
import { ProfileForm } from "@/components/profile/profile-form";

export default async function PerfilPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return <ProfileForm initialUser={user} initialSettings={user.settings ?? { theme: "system", currency: "BRL", language: "pt-BR" }} />;
}
