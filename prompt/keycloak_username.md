아주 좋은 질문입니다! 개념이 헷갈릴 수 있는 부분이네요.
  
  ★ Insight ─────────────────────────────────────
  인증(Authentication) vs 권한(Authorization) 분리 아키텍처:
  - Keycloak (인증): "당신이 누구인지" 확인 → username 제공
  - db.json (권한): "당신이 무엇을 할 수 있는지" 결정 → pages 확인
  - 연결 고리: Keycloak이 제공한 username을 db.json의 키로 사용
  ─────────────────────────────────────────────────

  🔐 왜 Keycloak에서 username을 가져올까요?

  현재 시스템 흐름:

  1. 사용자 로그인 시도
     ↓
  2. Keycloak SAML 인증
     - 비밀번호 확인 ✅
     - 신원 확인 ✅
     - "당신은 'user'입니다" ← nameID 제공
     ↓
  3. 세션 생성
     - username: "user" (Keycloak에서 받음)
     ↓
  4. 권한 체크 (db.json)
     - "user" 키를 찾음
     - pages: ["/dashboard"] 확인
     ↓
  5. 접근 허용/거부

  🎯 핵심 포인트

  Keycloak이 username을 제공하는 이유:

  1. 신원 식별 (Identity)
    - 로그인한 사람이 누구인지 알아야 합니다
    - 그래야 db.json에서 그 사람의 권한을 찾을 수 있습니다
  2. SAML의 기본 구조
    - SAML Response에는 항상 사용자 정보가 포함됩니다
    - nameID = 사용자의 고유 식별자
    - 이게 없으면 "누가" 로그인했는지 모릅니다
  3. 시스템 간 연결 고리
  Keycloak nameID: "user"
        ↓ (연결)
  db.json 키: "user"
        ↓
  권한: { pages: ["/dashboard"] }

  ---
  💡 비유로 이해하기

  호텔 시스템으로 비유하면:
  ┌──────┬──────────────────────────────┬────────────────────────────────────┐
  │ 역할 │           Keycloak           │              db.json               │
  ├──────┼──────────────────────────────┼────────────────────────────────────┤
  │ 기능 │ 프론트 데스크 (신분증 확인)  │ 층별 출입 권한 리스트              │
  ├──────┼──────────────────────────────┼────────────────────────────────────┤
  │ 질문 │ "당신이 진짜 김철수 맞나요?" │ "김철수는 어느 층에 갈 수 있나요?" │
  ├──────┼──────────────────────────────┼────────────────────────────────────┤
  │ 제공 │ "네, 이 분은 김철수입니다"   │ "김철수: 5층, 7층 출입 가능"       │
  └──────┴──────────────────────────────┴────────────────────────────────────┘
  - Keycloak이 **"김철수"**라는 이름을 제공하지 않으면...
  - db.json에서 누구의 권한을 확인할지 모릅니다!

  ---
  🔍 코드로 확인하기

  1. Keycloak에서 username 추출 (attribute-mapping.ts:15-18)

  const username = profile.nameID?.split('@')[0] || 'unknown';
  console.log(`[SAML] Extracted username: "${username}"`);
  // → "user"

  2. db.json에서 권한 확인 (proxy.ts:43-49)

  const hasAccess = await permissionService.checkPageAccess(
    session.user.username,  // ← "user" (Keycloak에서 받음)
    matchedPath
  );
  // db.json에서 "user" 키를 찾음

  3. db.json 구조

  {
    "users": {
      "user": {  // ← Keycloak nameID와 일치해야 함!
        "pages": ["/dashboard"]
      }
    }
  }

  ---
  🎓 다른 방식과 비교

  ❌ 만약 Keycloak에서 username을 안 가져온다면?

  // 불가능한 상황:
  const session = {
    authenticated: true,  // 로그인은 됨
    username: ???         // 누군지 모름!
  }

  // db.json에서 뭘 찾아야 할까요?
  db.users[???].pages  // 누구의 권한을 확인할지 모름!

  ✅ 대안: 완전히 분리하려면?

  Keycloak을 전혀 사용하지 않고 자체 로그인 시스템 구축:

  // 자체 로그인 폼
  POST /api/login
  {
    username: "user",
    password: "1234"
  }

  // db.json에서 직접 확인
  - 비밀번호 검증 ← Keycloak이 하던 일
  - 권한 확인 ← 이미 하고 있음

  하지만 이러면:
  - ❌ Keycloak의 SSO 기능 사용 불가
  - ❌ SAML 프로토콜 사용 불가
  - ❌ 비밀번호 관리를 직접 해야 함

  ---
  📊 현재 시스템의 장점
  ┌──────┬─────────────┬─────────────────────────────────────────────────────────┐
  │ 구분 │ 담당 시스템 │                          장점                           │
  ├──────┼─────────────┼─────────────────────────────────────────────────────────┤
  │ 인증 │ Keycloak    │ • 보안 전문 시스템• SSO 지원• SAML 표준                 │
  ├──────┼─────────────┼─────────────────────────────────────────────────────────┤
  │ 권한 │ db.json     │ • 유연한 권한 관리• 빠른 수정 가능• 코드 배포 없이 변경 │
  └──────┴─────────────┴─────────────────────────────────────────────────────────┘
  ---
  🤔 혹시 이런 걸 원하셨나요?

  질문 1: "Keycloak에서 testuser를 만들었는데, db.json에도 testuser를 추가해야 하나요?"

  답변: 네, 맞습니다!

  - Keycloak: testuser 계정 생성 + 비밀번호 관리
  - db.json: testuser 권한 설정 (어떤 페이지 접근 가능한지)

  질문 2: "username이 자동으로 db.json에 추가되면 안 되나요?"

  가능은 하지만 보안상 권장하지 않습니다:

  // 자동 추가 (위험)
  if (!userExists) {
    db.users[username] = {
      pages: ["/dashboard"]  // 모든 신규 사용자에게 기본 권한
    };
  }

  문제점:
  - ❌ 아무나 로그인하면 자동으로 권한 부여
  - ❌ 관리자 승인 없이 시스템 접근 가능
  - ❌ 보안 위험

  현재 방식 (안전):
  - ✅ 관리자가 db.json에 수동으로 추가
  - ✅ 승인된 사용자만 접근 가능

  ---
  ✅ 정리

  "왜 Keycloak에서 사용자를 가져오는가?"

  → 사용자가 누구인지 알아야 db.json에서 그 사람의 권한을 찾을 수 있기 때문입니다.

  Keycloak (인증):     "당신은 user입니다" ✅
                             ↓
  시스템 (연결):       username = "user"
                             ↓
  db.json (권한):      users["user"].pages
                             ↓
  결과 (접근 제어):    ["/dashboard"] 접근 허용

  더 궁금한 점이 있으시면 말씀해주세요! 🎯

  --Keycloak 인증과 db.json 사용자를 어떻게 연결하시겠습니까?

❯ 1. Email 자동 매핑 (권장)
     SAML email로 db.json을 검색. db.json 구조 변경 필요: username 대신 email을 키로 사용. Keycloak username과 완전히 독립적.
  2. 매핑 테이블 추가
     db.json에 mapping 섹션 추가 (예: keycloak_nameID → db_username). Keycloak 사용자와 시스템 사용자를 별도 관리. 가장 유연하지만 설정 복잡.
  3. 현재 방식 유지
     Keycloak nameID = db.json 키. 간단하지만 Keycloak username 변경 시 db.json도 수정 필요. 현재 동작 방식 그대로.
  4. 로그인 후 사용자 선택
     인증 후 별도 페이지에서 db.json 사용자 선택. 1개 Keycloak 계정으로 여러 시스템 사용자 전환 가능. UI 추가 필요.
  5. Type something.
────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────