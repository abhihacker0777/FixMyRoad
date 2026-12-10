import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { env } from './env';

export const SESSION_COOKIE_NAME = 'fmr_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

export type UserRole = 'CITIZEN' | 'OFFICER' | 'ADMIN' | 'SUPER_ADMIN';

export type SessionUser = {
  id: string;
  email: string | null;
  username: string | null;
  name: string | null;
  role: UserRole;
};

function getKey(): Uint8Array {
  return new TextEncoder().encode(env.AUTH_SECRET);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getKey());
}

const VALID_ROLES = new Set<UserRole>(['CITIZEN', 'OFFICER', 'ADMIN', 'SUPER_ADMIN']);

export async function verifySessionToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ['HS256'] });
    if (
      !payload.sub ||
      typeof payload.role !== 'string' ||
      !VALID_ROLES.has(payload.role as UserRole)
    ) {
      return null;
    }
    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      username: typeof payload.username === 'string' ? payload.username : null,
      name: typeof payload.name === 'string' ? payload.name : null,
      role: payload.role as UserRole
    };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    return await verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === 'production'
  };
}
