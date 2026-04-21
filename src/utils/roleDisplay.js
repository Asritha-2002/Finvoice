/**
 * Maps backend role values to user-facing labels only.
 * Never use for routes, API payloads, or role comparisons.
 */
export function formatRoleForDisplay(role) {
  if (!role) return 'User';
  const r = String(role).toLowerCase();
  if (r === 'agent') return 'Channel partner';
  if (r === 'company_admin') return 'Company admin';
  if (r === 'super_admin') return 'Super admin';
  if (r === 'user') return 'User';
  return String(role).replace(/_/g, ' ');
}
