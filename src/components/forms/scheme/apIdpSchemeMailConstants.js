/** Support email shown in AP IDP follow-up UI (must match Finvois support routing). */
export const SUPPORT_MAIL = 'krishnamurty2802@gmail.com';

/** Logged-in AP IDP form flow (mirror of PMEGP `/generate/pmegp` flow). */
export const AP_IDP_GENERATE_PATH = '/generate/ap-idp';

/** Post–AP IDP form follow-up mail flow. */
export const AP_IDP_SCHEME_MAIL_PATH = '/generate/ap-idp/scheme-mail';

/** AI-powered AP IDP assistance chat. */
export const AP_IDP_AI_CHAT_PATH = '/generate/ap-idp/ai-chat';

/** Public AP IDP form (`/schemes/ap-idp` — no login, no app sidebar). */
export const PUBLIC_AP_IDP_FORM_PATH = '/schemes/ap-idp';
export const PUBLIC_AP_IDP_SCHEME_MAIL_PATH = '/schemes/ap-idp/support';
export const PUBLIC_AP_IDP_AI_CHAT_PATH = '/schemes/ap-idp/ai-chat';

export const CHALLENGE_OPTIONS = [
  { id: 'project-report', label: 'Project report Requirement (Send message to Finvois Mail)' },
  { id: 'ap-idp-portal', label: 'Applying in AP IDP Portal (Send message to Finvois Mail)' },
  { id: 'bank-loan', label: 'Difficulty in getting bank loan (Send message to Bank Mail ID)' },
  { id: 'edp', label: 'EDP training (Send message to given Mail)' },
  { id: 'online-marketing', label: 'Need Online Marketing support (Send message to given Mail)' },
  { id: 'packaging', label: 'Need Packaging support (Send message to given Mail)' },
  { id: 'branding', label: 'Need Branding support (Send message to given Mail)' },
  { id: 'udyam', label: 'Need Udyam Registration (Send message to Finvois Mail)' },
  { id: 'itr', label: 'Need to file Income tax returns (Send message to Finvois Mail)' },
  { id: 'gst', label: 'Need GST Registration (Send message to Finvois Mail)' },
  { id: 'fssai', label: 'Need FSSAI Licence (Send message to Finvois Mail)' },
  { id: 'rental', label: 'Need Rental Agreement drafting (Send message to Finvois Mail)' },
  {
    id: 'other',
    label:
      'Any Other requirement / hand Holding support, please specify: (License Requirements etc) (Send message to Finvois Mail)',
  },
];

export const optionNameForMail = (opt, otherDetail) => {
  const base = opt.label.split(' (Send')[0].trim();
  if (opt.id === 'other' && otherDetail?.trim()) {
    return `${base}: ${otherDetail.trim()}`;
  }
  return base;
};
