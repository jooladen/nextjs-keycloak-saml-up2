import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getPermissionService } from '@/lib/permissions/service';

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // 공개 경로
  const publicPaths = [
    '/',
    '/login',
    '/access-denied',  // 권한 없는 사용자를 위한 안전한 fallback
  ];

  const isPublicPath = publicPaths.some(p => path === p);
  const isAuthAPI = path.startsWith('/api/auth');
  const isStaticFile = path.match(/\.(ico|png|jpg|jpeg|svg|css|js)$/);

  if (isPublicPath || isAuthAPI || isStaticFile) {
    return NextResponse.next();
  }

  // 세션 확인
  const session = await getSession();

  // 세션이 없거나 유효하지 않은 경우
  if (!session.user || !session.metadata) {
    return NextResponse.redirect(new URL('/api/auth/login', request.url));
  }

  // 세션 만료 체크
  if (session.metadata.expiresAt < Date.now()) {
    session.destroy();
    return NextResponse.redirect(new URL('/api/auth/login', request.url));
  }

  // 동적 권한 체크: db.json 기반
  const protectedPaths = ['/dashboard', '/admin', '/reports'];
  const matchedPath = protectedPaths.find(p => path.startsWith(p));

  if (matchedPath) {
    console.log(`[Proxy] Checking access - User: ${session.user.username}, Path: ${matchedPath}`);

    const permissionService = getPermissionService();
    const hasAccess = await permissionService.checkPageAccess(
      session.user.username,
      matchedPath
    );

    console.log(`[Proxy] Access result - User: ${session.user.username}, Path: ${matchedPath}, Allowed: ${hasAccess}`);

    if (!hasAccess) {
      console.warn(`[Proxy] Access denied - User: ${session.user.username}, Path: ${matchedPath}`);
      return NextResponse.redirect(new URL('/access-denied', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
