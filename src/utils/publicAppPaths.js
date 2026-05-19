/**
 * Frontend routes that must stay accessible without login (production SPA + API 401 handling).
 * Use path prefixes only — never hardcode hosts (works on localhost:5173 and finvois.com).
 */

/** Admin-only; must not be treated as anonymous public app routes. */
// PRODUCTION DISABLED: schemes
// const PROTECTED_SCHEME_PATHS = ['/schemes/mail'];
const PROTECTED_SCHEME_PATHS = [];

/** Public scheme / screening flows (forms, support mail, AI chat). */
// PRODUCTION DISABLED: PMEGP, AP-IDP, client screening
// const PUBLIC_SCHEME_PREFIXES = ['/schemes/pmegp', '/schemes/ap-idp', '/client-screening'];
const PUBLIC_SCHEME_PREFIXES = [];

/** Public calculator tools (no login). */
// PRODUCTION DISABLED: calculators
// const PUBLIC_CALCULATOR_PREFIXES = ['/calculators'];
const PUBLIC_CALCULATOR_PREFIXES = [];

/**
 * @param {string} [pathname] — defaults to current location
 */
export function isPublicAppPath(pathname) {
  const p =
    typeof pathname === 'string'
      ? pathname
      : typeof window !== 'undefined'
        ? window.location.pathname
        : '';
  if (!p) return false;
  if (PROTECTED_SCHEME_PATHS.some((blocked) => p === blocked || p.startsWith(`${blocked}/`))) {
    return false;
  }
  // PRODUCTION DISABLED: scheme finder
  // if (p === '/schemes') return true;
  if (PUBLIC_CALCULATOR_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}/`))) {
    return true;
  }
  return PUBLIC_SCHEME_PREFIXES.some((prefix) => p === prefix || p.startsWith(`${prefix}/`));
}
