/**
 * Backend routes that are intentionally public — no Bearer token and no 401 → /auth redirect.
 */
export function isPublicAnonymousApiPath(url) {
  const u = String(url || '');
  /* PRODUCTION DISABLED: schemes (PMEGP, AP-IDP, client screening) — anonymous API paths
  return (
    u.includes('/pmegp-ai/chat') ||
    u.includes('/pmegp-ai/chat/stream') ||
    u.includes('/support/pmegp') ||
    u.includes('/ap-idp-ai/chat') ||
    u.includes('/ap-idp-ai/chat/stream') ||
    u.includes('/support/ap-idp') ||
    u.includes('/support/client-screening')
  );
  */
  return false;
}
