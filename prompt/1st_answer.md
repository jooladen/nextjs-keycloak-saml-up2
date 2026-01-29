I'll implement this comprehensive plan to transform your authentication system. Let me start by creating the data structures and      
  repository pattern, then modify the existing files.

  ★ Insight ─────────────────────────────────────
  This implementation demonstrates the Repository Pattern - a critical architectural pattern that abstracts data access. By separating  
  the interface from implementation, we can swap data sources (JSON → PostgreSQL) without touching business logic. This follows the     
  Dependency Inversion Principle: high-level modules depend on abstractions, not concrete implementations.
  ─────────────────────────────────────────────────

  Let me create the task list and begin implementation:

● Now let me start implementing. First, I'll create the Phase 1 files (data structure and repository):
  ⎿  Interrupted · What should Claude do instead?

❯ 한글로 
                                               
● 알겠습니다! 한글로 진행하겠습니다. Phase 1부터 시작하여 데이터 구조와 Repository를 생성하겠습니다.
                                                  
● Write(src\data\db.json)
  ⎿  Wrote 1 lines to src\data\db.json
       1 {
       2   "users": {
       3     "admin": {
       4       "email": "admin@example.com",
       5       "displayName": "관리자",
       6       "pages": ["/dashboard", "/admin", "/reports"]
       7     },
       8     "testuser": { 
       9       "email": "testuser@example.com",
      10       "displayName": "테스트 사용자",
                    
● Write(src\types\permissions.d.ts)
  ⎿  Wrote 1 lines to src\types\permissions.d.ts  
       1 /**
       2  * 사용자 권한 정보
       3  */
       4 export interface UserPermissions {
       5   email: string;
       6   displayName: string;
       7   pages: string[];
       8 }
       9 
      10 /**

● Write(src\lib\permissions\repository\IPermissionRepository.ts)
  ⎿  Wrote 1 lines to src\lib\permissions\repository\IPermissionRepository.ts
       1 import { UserPermissions } from '@/types/permissions';
       2 
       3 /**
       4  * 권한 데이터 접근을 위한 Repository 인터페이스
       5  *
       6  * 이 인터페이스를 구현하면 다양한 데이터 소스(JSON, PostgreSQL 등)를
       7  * 비즈니스 로직 변경 없이 교체할 수 있습니다.
       8  */
       9 export interface IPermissionRepository {
      10   /**

● Write(src\lib\permissions\repository\JsonPermissionRepository.ts)
  ⎿  Wrote 1 lines to src\lib\permissions\repository\JsonPermissionRepository.ts
       1 import { promises as fs } from 'fs';
       2 import path from 'path';
       3 import { IPermissionRepository } from './IPermissionRepository';
       4 import { DbJsonSchema, UserPermissions } from '@/types/permissions';
       5 
       6 /**
       7  * db.json 파일을 사용하는 Permission Repository 구현
       8  *
       9  * 특징:
      10  * - 파일 수정 시간을 체크하여 자동 캐시 리로드

● Write(src\lib\permissions\repository\index.ts)
  ⎿  Wrote 1 lines to src\lib\permissions\repository\index.ts
       1 import { IPermissionRepository } from './IPermissionRepository';
       2 import { JsonPermissionRepository } from './JsonPermissionRepository';
       3 
       4 /**
       5  * Repository 인스턴스 (싱글톤)
       6  */
       7 let repositoryInstance: IPermissionRepository | null = null;
       8 
       9 /**
      10  * Permission Repository 싱글톤 팩토리

● Write(src\lib\permissions\service.ts)
  ⎿  Wrote 1 lines to src\lib\permissions\service.ts
       1 import { getPermissionRepository } from './repository';
       2 import { IPermissionRepository } from './repository/IPermissionRepository';
       3 import { UserPermissions } from '@/types/permissions';
       4 
       5 /**
       6  * Permission 비즈니스 로직 서비스
       7  *
       8  * Repository 패턴을 사용하여 데이터 접근을 추상화합니다.
       9  * 이 서비스는 어떤 데이터 소스를 사용하는지 알 필요가 없습니다.
      10  */

● ★ Insight ─────────────────────────────────────
  Phase 1 완료! Repository 패턴의 핵심 구조를 구축했습니다:
  - Interface (계약): IPermissionRepository가 "무엇을" 해야 하는지 정의
  - Implementation (구현): JsonPermissionRepository가 "어떻게" 할지 구현
  - Factory (생성): 싱글톤 패턴으로 인스턴스 관리 및 미래 확장 포인트 제공
  - Service (비즈니스 로직): Repository에 의존하여 재사용 가능한 권한 체크 로직 제공
  ─────────────────────────────────────────────────

  이제 Phase 2로 넘어가서 세션 구조를 변경하겠습니다:

● Read 1 file (ctrl+o to expand)    
 
● Update(src\types\session.d.ts)
  ⎿  Added 3 lines, removed 3 lines
      1  export interface SessionData {
      2    user?: {
      3 -    id: string;                                                                                                                
      3 +    username: string;      // Keycloak에서 가져온 사용자 ID                                                                    
      4      email: string;   
      5 -    name: string;                                                                                                              
      6 -    role: 'admin' | 'user';                                                                                                    
      5 +    displayName: string;   // 화면에 표시할 이름                                                                               
      6 +    // role 필드 제거 - 권한은 db.json에서 관리                                                                                
      7    };       
      8    saml?: {
      9      sessionIndex: string;
   
● Read 1 file (ctrl+o to expand)      
                                         
● 먼저 SAML attribute mapping을 간소화한 후 callback을 수정하겠습니다:
    
● Read 2 files (ctrl+o to expand)
    
● Update(src\types\saml.d.ts)
  ⎿  Added 3 lines, removed 2 lines   
       6  }
       7  
       8  export interface SAMLAttributes {       
       9 +  username: string;      // Keycloak username (인증 용도)                                                                     
      10    email?: string;           
      10 -  name: string; // Always has fallback in mapSAMLAttributes                                                                   
      11 -  role?: string;                                                                                                              
      11 +  displayName: string;   // 화면 표시용 이름                                                                                  
      12 +  // role 제거 - 권한은 db.json에서 관리                                                                                      
      13  }

● Update(src\config\saml\attribute-mapping.ts)
  ⎿  Added 15 lines, removed 17 lines
       7      return Array.isArray(value) ? value[0] : value;
       8    };                           
       9                                 
      10 -  // Email 추출 (필수)                                                                                                        
      10 +  // Email 추출                                                                                                               
      11    const email = getAttr(env.SAML_ATTR_EMAIL) || profile.nameID;
      12                                      
      13 -  // Name 추출 (없으면 email에서 username 부분 사용)                                                                          
      14 -  const name = getAttr(env.SAML_ATTR_NAME) ||                                                                                 
      15 -               profile.nameID?.split('@')[0] ||                                                                               
      16 -               email?.split('@')[0] ||                                                                                        
      17 -               'Unknown User';                                                                                                
      13 +  // Username 추출 (Keycloak의 사용자 ID)                                                                                     
      14 +  // nameID를 우선 사용하고, 없으면 email의 @ 앞부분 사용                                                                     
      15 +  const username = profile.nameID?.split('@')[0] ||                                                                           
      16 +                   email?.split('@')[0] ||                                                                                    
      17 +                   'unknown';                                                                                                 
      18  
      19 -  // Role 추출 (배열이면 admin이 포함되어 있는지 확인)                                                                        
      20 -  const roleValue = profile[env.SAML_ATTR_ROLE];                                                                              
      21 -  let role = 'user';                                                                                                          
      19 +  // DisplayName 추출 (화면에 표시할 이름)                                                                                    
      20 +  const displayName = getAttr(env.SAML_ATTR_NAME) ||                                                                          
      21 +                      profile.nameID?.split('@')[0] ||                                                                        
      22 +                      email?.split('@')[0] ||                                                                                 
      23 +                      'Unknown User';                                                                                         
      24  
      23 -  if (Array.isArray(roleValue)) {                                                                                             
      24 -    // 배열에서 'admin' 역할이 있는지 확인                                                                                    
      25 -    role = roleValue.includes('admin') ? 'admin' : 'user';                                                                    
      26 -  } else if (roleValue) {                                                                                                     
      27 -    role = roleValue;                                                                                                         
      28 -  }                                                                                                                           
      25 +  // Role은 완전히 무시 - Keycloak은 인증만 담당                                                                              
      26 +  // 권한은 db.json에서 관리                                                                                                  
      27  
      28    return {
      29 +    username,                                                                                                                 
      30      email: email || '',
      32 -    name,                                                                                                                     
      33 -    role,                                                                                                                     
      31 +    displayName,                                                                                                              
      32    };
      33  }
      34  

● Update(src\app\api\auth\callback\route.ts)
  ⎿  Added 6 lines, removed 6 lines
      30        );         
      31      }     
      32                
      33 -    // Attribute 매핑                                                                                                         
      33 +    // Attribute 매핑 (인증 정보만 추출, role은 무시)                                                                         
      34      const attributes = mapSAMLAttributes(profile);
      35  
      36 -    // Email은 필수 (name은 fallback 처리되므로 항상 존재)                                                                    
      36 +    // Email은 필수 (displayName은 fallback 처리되므로 항상 존재)                                                             
      37      if (!attributes.email) {
      38        console.error('Missing email attribute');
      39        return NextResponse.json(
     ...
      42        );
      43      }
      44  
      45 -    // 세션 생성                                                                                                              
      45 +    // 세션 생성 (role 없이 username, email, displayName만 저장)                                                              
      46      const session = await getSession();
      47  
      48      session.user = {
      49 -      id: profile.nameID ?? attributes.email,                                                                                 
      49 +      username: attributes.username,                                                                                          
      50        email: attributes.email,
      51 -      name: attributes.name,                                                                                                  
      52 -      role: (attributes.role === 'admin' ? 'admin' : 'user') as 'admin' | 'user',                                             
      51 +      displayName: attributes.displayName,                                                                                    
      52 +      // role 필드 제거 - 권한은 db.json에서 관리                                                                             
      53      };
      54  
      55      session.saml = {

● ★ Insight ─────────────────────────────────────
  Phase 2 완료! **인증(Authentication)**과 **권한(Authorization)**의 분리:
  - Keycloak SAML은 "이 사람이 누구인지" 확인 (인증)
  - db.json은 "이 사람이 무엇을 할 수 있는지" 결정 (권한)
  - 세션에서 role을 제거하여 두 관심사를 완전히 분리했습니다
                            
  이것이 관심사의 분리(Separation of Concerns) 원칙의 실제 적용입니다!
  ─────────────────────────────────────────────────
     
  이제 Phase 3로 넘어가 권한 체크 로직을 변경하겠습니다:
     
● Read 1 file (ctrl+o to expand)      
    
● Update(src\lib\auth\session.ts)
  ⎿  Added 1 line
      2  import { cookies } from 'next/headers';
      3  import type { SessionData } from '@/types/session';
      4  import { env } from '@/lib/utils/env';
      5 +import { getPermissionService } from '@/lib/permissions/service';                                                              
      6                     
      7  export const sessionOptions: SessionOptions = {
      8    password: env.SESSION_SECRET,      
     
● Update(src\lib\auth\session.ts)
  ⎿  Added 27 lines, removed 3 lines
      51    return session.user;
      52  }
      53  
      54 -export async function requireAdmin() {                                                                                        
      54 +/**                                                                                                                           
      55 + * 특정 페이지에 대한 접근 권한을 확인합니다.                                                                                 
      56 + * 권한이 없으면 에러를 발생시킵니다.                                                                                         
      57 + *                                                                                                                            
      58 + * @param pagePath 확인할 페이지 경로 (예: '/admin')                                                                          
      59 + * @returns 인증된 사용자 정보                                                                                                
      60 + */                                                                                                                           
      61 +export async function requirePageAccess(pagePath: string) {                                                                   
      62    const user = await requireAuth();
      63 +  const permissionService = getPermissionService();                                                                           
      64  
      57 -  if (user.role !== 'admin') {                                                                                                
      58 -    throw new Error('Forbidden: Admin access required');                                                                      
      65 +  const hasAccess = await permissionService.checkPageAccess(                                                                  
      66 +    user.username,                                                                                                            
      67 +    pagePath                                                                                                                  
      68 +  );                                                                                                                          
      69 +                                                                                                                              
      70 +  if (!hasAccess) {                                                                                                           
      71 +    throw new Error(`Forbidden: No access to ${pagePath}`);                                                                   
      72    }
      73  
      74    return user;
      75  }
      76 +                                                                                                                              
      77 +/**                                                                                                                           
      78 + * 현재 사용자가 접근 가능한 모든 페이지 목록을 반환합니다.                                                                   
      79 + *                                                                                                                            
      80 + * @returns 페이지 경로 배열                                                                                                  
      81 + */                                                                                                                           
      82 +export async function getUserPages() {                                                                                        
      83 +  const user = await requireAuth();                                                                                           
      84 +  const permissionService = getPermissionService();                                                                           
      85 +  return permissionService.getUserAccessiblePages(user.username);                                                             
      86 +}                                                                                                                             

● Read 1 file (ctrl+o to expand)          
    
● Update(src\proxy.ts)
  ⎿  Added 1 line
      1  import { NextResponse } from 'next/server';
      2  import type { NextRequest } from 'next/server';
      3  import { getSession } from '@/lib/auth/session';
      4 +import { getPermissionService } from '@/lib/permissions/service';                                                              
      5  
      6  export async function proxy(request: NextRequest) {
      7    const path = request.nextUrl.pathname;

● Update(src\proxy.ts)
  ⎿  Added 13 lines, removed 3 lines
      34      return NextResponse.redirect(new URL('/api/auth/login', request.url));
      35    }           
      36  
      37 -  // RBAC: admin 페이지 접근 제어                                                                                             
      38 -  if (path.startsWith('/admin')) {                                                                                            
      39 -    if (session.user.role !== 'admin') {                                                                                      
      37 +  // 동적 권한 체크: db.json 기반                                                                                             
      38 +  const protectedPaths = ['/dashboard', '/admin', '/reports'];                                                                
      39 +  const matchedPath = protectedPaths.find(p => path.startsWith(p));                                                           
      40 +                                                                                                                              
      41 +  if (matchedPath) {                                                                                                          
      42 +    const permissionService = getPermissionService();                                                                         
      43 +    const hasAccess = await permissionService.checkPageAccess(                                                                
      44 +      session.user.username,                                                                                                  
      45 +      matchedPath                                                                                                             
      46 +    );                                                                                                                        
      47 +                                                                                                                              
      48 +    if (!hasAccess) {                                                                                                         
      49 +      // 권한이 없으면 dashboard로 리다이렉트                                                                                 
      50        return NextResponse.redirect(new URL('/dashboard', request.url));
      51      }
      52    }

● Read 1 file (ctrl+o to expand)         
    
● Update(src\app\(protected)\admin\page.tsx)
  ⎿  Added 2 lines, removed 2 lines
      1 -import { requireAdmin } from '@/lib/auth/session';                                                                             
      1 +import { requirePageAccess } from '@/lib/auth/session';                                                                        
      2  import Link from 'next/link';
      3  
      4  export default async function AdminPage() {
      5 -  const user = await requireAdmin();                                                                                           
      5 +  const user = await requirePageAccess('/admin');                                                                              
      6  
      7    return (
      8      <div className="min-h-screen bg-gray-100">
   
● Update(src\app\(protected)\admin\page.tsx)
  ⎿  Added 1 line, removed 1 line        
      18              </div>
      19              <div className="flex items-center space-x-4">
      20                <div className="text-sm text-purple-100">
      21 -                <span className="font-medium text-white">{user.name}</span>                                                   
      21 +                <span className="font-medium text-white">{user.displayName}</span>                                            
      22                  <span className="ml-2">({user.email})</span>
      23                </div>
      24                <Link

● Read 1 file (ctrl+o to expand)    
                                    
● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 3 lines, removed 3 lines
      1 -import { getSession } from '@/lib/auth/session';                                                                               
      1 +import { requireAuth, getUserPages } from '@/lib/auth/session';                                                                
      2  import Link from 'next/link';
      3  
      4  export default async function DashboardPage() {
      5 -  const session = await getSession();                                                                                          
      6 -  const user = session.user!;                                                                                                  
      5 +  const user = await requireAuth();                                                                                            
      6 +  const accessiblePages = await getUserPages();                                                                                
      7  
      8    return (
      9      <div className="min-h-screen bg-gray-100">
   
● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 1 line, removed 1 line        
      16              </div>
      17              <div className="flex items-center space-x-4">
      18                <div className="text-sm text-gray-700">
      19 -                <span className="font-medium">{user.name}</span>                                                              
      19 +                <span className="font-medium">{user.displayName}</span>                                                       
      20                  <span className="ml-2 text-gray-500">({user.email})</span>
      21                </div>
      22                <Link

● Read 1 file (ctrl+o to expand)          
    
● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 1 line, removed 1 line
      35        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      36          {/* 환영 메시지 */}
      37          <div className="bg-white rounded-lg shadow p-6 mb-6">
      38 -          <h2 className="text-2xl font-bold text-gray-900">안녕하세요, {user.name}님</h2>                                     
      38 +          <h2 className="text-2xl font-bold text-gray-900">안녕하세요, {user.displayName}님</h2>                              
      39            <p className="mt-2 text-gray-600">SSO 인증을 통해 자동으로 로그인되었습니다.</p>
      40          </div>              
      41  

● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 1 line, removed 1 line
      50                </div>
      51                <div className="ml-4">
      52                  <p className="text-sm font-medium text-gray-500">사용자 ID</p>
      53 -                <p className="text-lg font-semibold text-gray-900">{user.name}</p>                                            
      53 +                <p className="text-lg font-semibold text-gray-900">{user.username}</p>                                        
      54                </div>
      55              </div>
      56            </div>

● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 4 lines, removed 16 lines
      71  
      72            <div className="bg-white rounded-lg shadow p-6">
      73              <div className="flex items-center">
      74 -              <div className={`flex-shrink-0 rounded-lg p-3 ${                                                                
      75 -                user.role === 'admin' ? 'bg-purple-100' : 'bg-gray-100'                                                       
      76 -              }`}>                                                                                                            
      77 -                <svg className={`h-6 w-6 ${                                                                                   
      78 -                  user.role === 'admin' ? 'text-purple-600' : 'text-gray-600'                                                 
      79 -                }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">                                                    
      74 +              <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">                                                    
      75 +                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">               
      76                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.95       
          5 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03       
           9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      77                  </svg>
      78                </div>
      79                <div className="ml-4">
      84 -                <p className="text-sm font-medium text-gray-500">권한</p>                                                     
      85 -                <p className="text-lg font-semibold">                                                                         
      86 -                  <span className={`px-3 py-1 rounded-full text-sm ${                                                         
      87 -                    user.role === 'admin'                                                                                     
      88 -                      ? 'bg-purple-100 text-purple-800'                                                                       
      89 -                      : 'bg-gray-100 text-gray-800'                                                                           
      90 -                  }`}>                                                                                                        
      91 -                    {user.role === 'admin' ? '관리자' : '일반 사용자'}                                                        
      92 -                  </span>                                                                                                     
      93 -                </p>                                                                                                          
      80 +                <p className="text-sm font-medium text-gray-500">접근 가능한 페이지</p>                                       
      81 +                <p className="text-lg font-semibold text-gray-900">{accessiblePages.length}개</p>                             
      82                </div>
      83              </div>
      84            </div>

● Update(src\app\(protected)\dashboard\page.tsx)
  ⎿  Added 1 line, removed 1 line
      109                <span className="ml-3 text-sm font-medium text-gray-900">근태 관리</span>
      110              </button>
      111  
      112 -            {user.role === 'admin' ? (                                                                                       
      112 +            {accessiblePages.includes('/admin') ? (                                                                          
      113                <Link
      114                  href="/admin"
      115                  className="flex items-center p-4 border-2 border-purple-300 bg-purple-50 rounded-lg hover:border-purpl       
           e-500 hover:bg-purple-100 transition-colors"

● 완벽합니다! Phase 3가 완료되었습니다. 이제 모든 구현이 끝났습니다:

● ★ Insight ─────────────────────────────────────
  구현 완료! 이 프로젝트는 SOLID 원칙의 실제 적용 사례입니다:
  - S (단일 책임): 각 클래스가 하나의 책임만 담당 (Repository는 데이터 접근, Service는 비즈니스 로직)
  - O (개방-폐쇄): 새로운 데이터 소스(PostgreSQL) 추가 시 기존 코드 수정 없이 확장 가능
  - L (리스코프 치환): 어떤 Repository 구현체든 인터페이스만 맞으면 교체 가능
  - I (인터페이스 분리): IPermissionRepository가 필요한 메서드만 정의
  - D (의존성 역전): 고수준 모듈(Service)이 저수준 모듈(JsonRepository)이 아닌 추상화(Interface)에 의존
  ─────────────────────────────────────────────────

  🎉 구현 완료!

  모든 작업이 성공적으로 완료되었습니다. 주요 변경 사항:

  ✅ Phase 1: Repository 패턴 구축

  - src/data/db.json - 권한 데이터베이스
  - src/types/permissions.d.ts - 타입 정의
  - src/lib/permissions/repository/IPermissionRepository.ts - 인터페이스
  - src/lib/permissions/repository/JsonPermissionRepository.ts - JSON 구현 (캐싱 포함)
  - src/lib/permissions/repository/index.ts - 싱글톤 팩토리
  - src/lib/permissions/service.ts - 비즈니스 로직

  ✅ Phase 2: 세션 구조 변경

  - src/types/session.d.ts - role 제거, username/displayName 추가
  - src/types/saml.d.ts - SAMLAttributes 타입 업데이트
  - src/config/saml/attribute-mapping.ts - role 로직 제거
  - src/app/api/auth/callback/route.ts - 인증 정보만 저장

  ✅ Phase 3: 동적 권한 체크

  - src/lib/auth/session.ts - requirePageAccess(), getUserPages() 추가
  - src/proxy.ts - 동적 권한 체크로 전환
  - src/app/(protected)/admin/page.tsx - requirePageAccess 사용
  - src/app/(protected)/dashboard/page.tsx - 동적 메뉴 렌더링

  ---
  🚀 다음 단계: 테스트

  개발 서버를 시작하여 테스트하세요:

  npm run dev

  테스트 시나리오:

  1. admin 사용자 테스트
  - Keycloak에서 username="admin"으로 로그인
  - ✅ /dashboard 접근 성공
  - ✅ /admin 접근 성공
  - ✅ 대시보드에서 "시스템 관리" 메뉴 표시

  2. testuser 테스트
  - Keycloak에서 username="testuser"로 로그인
  - ✅ /dashboard 접근 성공
  - ❌ /admin 접근 시 /dashboard로 리다이렉트
  - ✅ 대시보드에서 "시스템 관리" 메뉴 숨김

  3. 권한 변경 테스트
  - src/data/db.json 편집:
  "testuser": {
    "pages": ["/dashboard", "/admin"]
  }
  - 서버 재시작
  - ✅ testuser가 /admin 접근 가능

  ---
  💡 PostgreSQL 마이그레이션 준비

  나중에 PostgreSQL로 전환할 때는:

  1. PrismaPermissionRepository.ts 구현
  2. src/lib/permissions/repository/index.ts에서 환경 변수로 선택
  3. 비즈니스 로직은 전혀 수정하지 않아도 됩니다!

  ---
  구현이 완료되었으니 테스트를 진행해보세요! 문제가 있으면 알려주시면 함께 해결하겠습니다. 🎯