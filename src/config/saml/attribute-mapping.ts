import type { SAMLProfile, SAMLAttributes } from '@/types/saml';
import { env } from '@/lib/utils/env';

export function mapSAMLAttributes(profile: SAMLProfile): SAMLAttributes {
  const getAttr = (attrName: string) => {
    const value = profile[attrName];
    return Array.isArray(value) ? value[0] : value;
  };

  // Email 추출
  const email = getAttr(env.SAML_ATTR_EMAIL) || profile.nameID;

  // Username 추출 (Keycloak의 사용자 ID)
  // nameID를 우선 사용하고, 없으면 email의 @ 앞부분 사용
  const username = profile.nameID?.split('@')[0] ||
                   email?.split('@')[0] ||
                   'unknown';

  console.log(`[SAML] Extracted username: "${username}" from nameID: "${profile.nameID}"`);

  // DisplayName 추출 (화면에 표시할 이름)
  const displayName = getAttr(env.SAML_ATTR_NAME) ||
                      profile.nameID?.split('@')[0] ||
                      email?.split('@')[0] ||
                      'Unknown User';

  // Role은 완전히 무시 - Keycloak은 인증만 담당
  // 권한은 db.json에서 관리

  return {
    username,
    email: email || '',
    displayName,
  };
}

export function loadCertificate(certPath: string): string {
  const fs = require('fs');
  const path = require('path');
  const fullPath = path.resolve(process.cwd(), certPath);
  return fs.readFileSync(fullPath, 'utf-8');
}
