import { getSession } from '@/lib/auth/session';
import Link from 'next/link';

export default async function AccessDeniedPage() {
  // 인증된 사용자 정보 가져오기 (세션은 있지만 권한 없음)
  let username = 'Unknown';
  let isAuthenticated = false;

  try {
    const session = await getSession();
    if (session.user) {
      username = session.user.username;
      isAuthenticated = true;
    }
  } catch {
    // 세션이 없는 경우 - 로그인 페이지로 안내
  }

  // 세션이 없으면 로그인 페이지로 리디렉트
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">
              인증이 필요합니다
            </h1>
            <p className="mt-4 text-gray-600">
              이 페이지에 접근하려면 로그인이 필요합니다.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              로그인하기
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8">
        <div className="text-center">
          {/* 경고 아이콘 */}
          <svg
            className="mx-auto h-12 w-12 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>

          <h1 className="mt-4 text-2xl font-bold text-gray-900">
            접근 권한이 없습니다
          </h1>

          <div className="mt-4 text-left bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">{username}</span>님은 이 시스템에 등록되지 않았습니다.
            </p>
            <p className="mt-2 text-sm text-gray-600">
              요청하신 페이지에 대한 접근 권한이 없거나, 시스템에 사용자 계정이 등록되지 않았습니다.
            </p>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>접근 권한이 필요하신가요?</strong>
            </p>
            <p className="mt-2 text-sm text-gray-600">
              시스템 관리자에게 연락하여 다음 정보와 함께 접근 권한을 요청하세요:
            </p>
            <div className="mt-3 text-xs text-left bg-white rounded p-3 font-mono text-gray-800">
              사용자 ID: <span className="font-bold text-blue-600">{username}</span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <Link
              href="/api/auth/logout"
              className="block w-full px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              로그아웃
            </Link>

            <p className="text-xs text-gray-400">
              다른 계정으로 로그인하려면 먼저 로그아웃하세요.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
