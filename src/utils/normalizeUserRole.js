export function normalizeUserRole(role) {
  const normalized = String(role || '').trim().toLowerCase();
  if (normalized === 'super_admin') return 'admin';
  return normalized;
}
