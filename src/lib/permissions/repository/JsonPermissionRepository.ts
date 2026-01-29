import { promises as fs } from 'fs';
import path from 'path';
import { IPermissionRepository } from './IPermissionRepository';
import { DbJsonSchema, UserPermissions } from '@/types/permissions';

/**
 * db.json 파일을 사용하는 Permission Repository 구현
 *
 * 특징:
 * - 파일 수정 시간을 체크하여 자동 캐시 리로드
 * - 메모리 캐싱으로 성능 최적화
 */
export class JsonPermissionRepository implements IPermissionRepository {
  private dbPath: string;
  private cache: DbJsonSchema | null = null;
  private lastModified: number = 0;

  constructor() {
    // src/data/db.json 경로
    this.dbPath = path.join(process.cwd(), 'src', 'data', 'db.json');
  }

  /**
   * db.json 파일을 로드하고 캐시를 업데이트합니다.
   * 파일이 수정되었을 경우에만 다시 읽습니다.
   */
  private async loadData(): Promise<DbJsonSchema> {
    try {
      const stats = await fs.stat(this.dbPath);

      // 파일이 수정되었거나 캐시가 없으면 리로드
      if (stats.mtimeMs > this.lastModified || !this.cache) {
        const content = await fs.readFile(this.dbPath, 'utf-8');
        this.cache = JSON.parse(content) as DbJsonSchema;
        this.lastModified = stats.mtimeMs;
      }

      return this.cache;
    } catch (error) {
      console.error('Failed to load db.json:', error);
      throw new Error('권한 데이터를 로드할 수 없습니다.');
    }
  }

  async getUserPermissions(username: string): Promise<UserPermissions | null> {
    const data = await this.loadData();
    return data.users[username] || null;
  }

  async hasPageAccess(username: string, pagePath: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(username);
    if (!permissions) {
      return false;
    }

    // 정확한 경로 매치 또는 상위 경로 매치
    return permissions.pages.some((allowedPath) => {
      return pagePath === allowedPath || pagePath.startsWith(allowedPath + '/');
    });
  }

  async getUserPages(username: string): Promise<string[]> {
    const permissions = await this.getUserPermissions(username);
    return permissions?.pages || [];
  }

  async userExists(username: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(username);
    return permissions !== null;
  }
}
