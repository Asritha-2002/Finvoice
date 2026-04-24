import { normalizeUserRole } from './normalizeUserRole';

/**
 * Maps backend role values to user-facing labels only.
 * Never use for routes, API payloads, or role comparisons.
 */
export function formatRoleForDisplay(role, userContext = null) {
  if (!role) {
    if (userContext?.companyId || userContext?.company_name) return 'Company user';
    return 'User';
  }
  const r = normalizeUserRole(role);
  if (r === 'agent') return 'Channel partner';
  if (r === 'company_admin') return 'Company admin';
  // Display label kept as "Super admin" even though the code-level role is `admin`.
  if (r === 'admin') return 'Super admin';
  if (r === 'user') {
    if (userContext?.companyId || userContext?.company_name) return 'Company user';
    return 'User';
  }
  return String(role).replace(/_/g, ' ');
}
