export interface SessionData {
  user?: {
    username: string;      // Keycloak에서 가져온 사용자 ID
    email: string;
    displayName: string;   // 화면에 표시할 이름
    // role 필드 제거 - 권한은 db.json에서 관리
  };
  saml?: {
    sessionIndex: string;
    nameID: string;
    nameIDFormat: string;
  };
  metadata?: {
    loginAt: number;
    expiresAt: number;
  };
}
