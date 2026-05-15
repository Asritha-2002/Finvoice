/**
 * Backend routes that are intentionally public — no Bearer token and no 401 → /auth redirect.
 */
export function isPublicAnonymousApiPath(url) {
  const u = String(url || '');
  return (
    u.includes('/pmegp-ai/chat') ||
    u.includes('/support/pmegp') ||
    u.includes('/ap-idp-ai/chat') ||
    u.includes('/support/ap-idp') ||
    u.includes('/support/client-screening')
  );
}
