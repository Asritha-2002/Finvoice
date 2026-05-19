/**
 * Production feature toggles — set to false to hide UI routes/nav for features
 * not needed in production. Re-enable individually when ready to ship.
 *
 * 1. leadManagement — lead partner login, admin leads/services CRM, public /services
 * 2. schemes — PMEGP, AP-IDP, client screening, scheme finder, admin scheme tools
 * 3. calculators — EMI calculator and related public tools
 */
export const PRODUCTION_FEATURES = {
  leadManagement: false,
  schemes: false,
  calculators: false,
};
