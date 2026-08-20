import { NextResponse } from "next/server";
import { clearSessionCookie, destroyCurrentSession } from "@/backend/lib/session";

export async function POST() {
  await destroyCurrentSession();
  const response = NextResponse.json({ message: "Logout realizado." });
  clearSessionCookie(response);
  return response;
}
