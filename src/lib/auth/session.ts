import { getIronSession, IronSession, SessionOptions } from 'iron-session';
import { cookies } from 'next/headers';
import type { SessionData } from '@/types/session';
import { env } from '@/lib/utils/env';
import { getPermissionService } from '@/lib/permissions/service';

export const sessionOptions: SessionOptions = {
  password: env.SESSION_SECRET,
  cookieName: 'nextjs_saml_session',
  cookieOptions: {
    secure: env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: env.SESSION_MAX_AGE,
    path: '/',
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();

  if (!session.user || !session.metadata) {
    return false;
  }

  // 세션 만료 체크
  if (session.metadata.expiresAt < Date.now()) {
    session.destroy();
    return false;
  }

  return true;
}

export async function requireAuth() {
  const session = await getSession();

  if (!session.user) {
    throw new Error('Unauthorized');
  }

  if (session.metadata && session.metadata.expiresAt < Date.now()) {
    session.destroy();
    throw new Error('Session expired');
  }

  return session.user;
}

/**
 * 특정 페이지에 대한 접근 권한을 확인합니다.
 * 권한이 없으면 에러를 발생시킵니다.
 *
 * @param pagePath 확인할 페이지 경로 (예: '/admin')
 * @returns 인증된 사용자 정보
 */
export async function requirePageAccess(pagePath: string) {
  const user = await requireAuth();
  const permissionService = getPermissionService();

  const hasAccess = await permissionService.checkPageAccess(
    user.username,
    pagePath
  );

  if (!hasAccess) {
    throw new Error(`Forbidden: No access to ${pagePath}`);
  }

  return user;
}

/**
 * 현재 사용자가 접근 가능한 모든 페이지 목록을 반환합니다.
 *
 * @returns 페이지 경로 배열
 */
export async function getUserPages() {
  const user = await requireAuth();
  const permissionService = getPermissionService();
  return permissionService.getUserAccessiblePages(user.username);
}
