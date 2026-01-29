import { getPermissionRepository } from './repository';
import { IPermissionRepository } from './repository/IPermissionRepository';
import { UserPermissions } from '@/types/permissions';

/**
 * Permission 비즈니스 로직 서비스
 *
 * Repository 패턴을 사용하여 데이터 접근을 추상화합니다.
 * 이 서비스는 어떤 데이터 소스를 사용하는지 알 필요가 없습니다.
 */
export class PermissionService {
  private repository: IPermissionRepository;

  constructor(repository?: IPermissionRepository) {
    this.repository = repository || getPermissionRepository();
  }

  /**
   * 사용자의 페이지 접근 권한을 확인합니다.
   *
   * @param username 사용자명
   * @param pagePath 페이지 경로
   * @returns 접근 가능 여부
   */
  async checkPageAccess(username: string, pagePath: string): Promise<boolean> {
    return this.repository.hasPageAccess(username, pagePath);
  }

  /**
   * 사용자가 접근 가능한 모든 페이지 목록을 가져옵니다.
   *
   * @param username 사용자명
   * @returns 페이지 경로 배열
   */
  async getUserAccessiblePages(username: string): Promise<string[]> {
    return this.repository.getUserPages(username);
  }

  /**
   * 사용자의 전체 권한 정보를 가져옵니다.
   *
   * @param username 사용자명
   * @returns 사용자 권한 정보 또는 null
   */
  async getUserPermissions(username: string): Promise<UserPermissions | null> {
    return this.repository.getUserPermissions(username);
  }

  /**
   * 사용자가 시스템에 등록되어 있는지 확인합니다.
   *
   * @param username 사용자명
   * @returns 사용자 존재 여부
   */
  async userExists(username: string): Promise<boolean> {
    return this.repository.userExists(username);
  }
}

/**
 * 기본 Permission Service 인스턴스를 반환합니다.
 */
export function getPermissionService(): PermissionService {
  return new PermissionService();
}
