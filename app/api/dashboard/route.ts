import { NextResponse } from "next/server";
import { getSessionUser } from "@/backend/lib/session";
import { getDashboardSummary } from "@/backend/lib/finance";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Não autenticado." }, { status: 401 });
  }

  const month = new URL(request.url).searchParams.get("month");
  const summary = await getDashboardSummary(user.id, month);
  return NextResponse.json(summary);
}
