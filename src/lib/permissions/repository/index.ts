import { IPermissionRepository } from './IPermissionRepository';
import { JsonPermissionRepository } from './JsonPermissionRepository';

/**
 * Repository 인스턴스 (싱글톤)
 */
let repositoryInstance: IPermissionRepository | null = null;

/**
 * Permission Repository 싱글톤 팩토리
 *
 * 현재는 JsonPermissionRepository를 반환하지만,
 * 나중에 환경 변수를 통해 다른 구현체(Prisma 등)를 선택할 수 있습니다.
 *
 * @example
 * // 미래의 확장 예시
 * export function getPermissionRepository(): IPermissionRepository {
 *   if (process.env.USE_PRISMA === 'true') {
 *     return new PrismaPermissionRepository();
 *   }
 *   return new JsonPermissionRepository();
 * }
 */
export function getPermissionRepository(): IPermissionRepository {
  if (!repositoryInstance) {
    repositoryInstance = new JsonPermissionRepository();
  }
  return repositoryInstance;
}
