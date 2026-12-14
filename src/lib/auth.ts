import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { databaseConfigured, query } from "./db";

const SESSION = "marlow_session";

export type SessionUser = { id: string; email: string; name: string };

function cookieOptions(maxAge?: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(maxAge ? { maxAge } : {}),
  };
}

export async function getUser(): Promise<SessionUser | null> {
  if (!databaseConfigured()) return null;
  try {
    const jar = await cookies();
    const token = jar.get(SESSION)?.value;
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
    const result = await query<SessionUser>(
      `SELECT u.id, u.email, u.name
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = $1 AND s.expires_at > now()`,
      [token],
    );
    return result.rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await query(
    `INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, now() + interval '30 days')`,
    [token, userId],
  );
  const jar = await cookies();
  jar.set(SESSION, token, cookieOptions(60 * 60 * 24 * 30));
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION)?.value;
  if (token) await query("DELETE FROM sessions WHERE id = $1", [token]);
  jar.delete(SESSION);
}

let dummyHash: string | null = null;

export async function passwordMatches(password: string, hash: string | undefined) {
  const compareTo = hash ?? (dummyHash ??= await bcrypt.hash("marlow-not-a-user", 10));
  const ok = await bcrypt.compare(password, compareTo);
  return Boolean(hash) && ok;
}
