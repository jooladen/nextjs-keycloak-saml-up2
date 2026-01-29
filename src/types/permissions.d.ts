/**
 * 사용자 권한 정보
 */
export interface UserPermissions {
  email: string;
  displayName: string;
  pages: string[];
}

/**
 * db.json 스키마 구조
 */
export interface DbJsonSchema {
  users: {
    [username: string]: UserPermissions;
  };
}
