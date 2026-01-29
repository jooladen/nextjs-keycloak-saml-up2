export interface SAMLProfile {
  nameID?: string;
  nameIDFormat?: string;
  sessionIndex?: string;
  [key: string]: any;
}

export interface SAMLAttributes {
  username: string;      // Keycloak username (인증 용도)
  email?: string;
  displayName: string;   // 화면 표시용 이름
  // role 제거 - 권한은 db.json에서 관리
}
