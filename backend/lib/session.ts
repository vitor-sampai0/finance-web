import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import {
  DEFAULT_SESSION_DAYS,
  SESSION_COOKIE_NAME,
} from "./constants";
import { createToken, hashSensitiveValue } from "./security";

export type SessionUser = Awaited<ReturnType<typeof getSessionUser>>;

export async function createUserSession(userId: string) {
  const token = createToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + DEFAULT_SESSION_DAYS);

  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashSensitiveValue(token),
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export function applySessionCookie(response: NextResponse, token: string, expiresAt: Date) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0),
  });
}

export async function getSessionTokenFromCookies() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getSessionUser() {
  const token = await getSessionTokenFromCookies();
  if (!token) {
    return null;
  }

  const tokenHash = hashSensitiveValue(token);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          settings: true,
          categories: true,
          budgets: {
            include: { category: true },
          },
          financialGoals: true,
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.session.delete({ where: { id: session.id } });
    return null;
  }

  return session.user;
}

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}

export async function destroyCurrentSession() {
  const token = await getSessionTokenFromCookies();
  if (!token) {
    return;
  }

  await prisma.session.deleteMany({
    where: { tokenHash: hashSensitiveValue(token) },
  });
}
