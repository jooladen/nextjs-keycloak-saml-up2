import { UserPermissions } from '@/types/permissions';

/**
 * 권한 데이터 접근을 위한 Repository 인터페이스
 *
 * 이 인터페이스를 구현하면 다양한 데이터 소스(JSON, PostgreSQL 등)를
 * 비즈니스 로직 변경 없이 교체할 수 있습니다.
 */
export interface IPermissionRepository {
  /**
   * 사용자의 권한 정보를 조회합니다.
   * @param username 사용자명
   * @returns 사용자 권한 정보 또는 null (사용자가 없을 경우)
   */
  getUserPermissions(username: string): Promise<UserPermissions | null>;

  /**
   * 사용자가 특정 페이지에 접근 권한이 있는지 확인합니다.
   * @param username 사용자명
   * @param pagePath 페이지 경로 (예: '/admin')
   * @returns 접근 권한 여부
   */
  hasPageAccess(username: string, pagePath: string): Promise<boolean>;

  /**
   * 사용자가 접근 가능한 모든 페이지 목록을 반환합니다.
   * @param username 사용자명
   * @returns 페이지 경로 배열
   */
  getUserPages(username: string): Promise<string[]>;

  /**
   * 사용자가 존재하는지 확인합니다.
   * @param username 사용자명
   * @returns 사용자 존재 여부
   */
  userExists(username: string): Promise<boolean>;
}
