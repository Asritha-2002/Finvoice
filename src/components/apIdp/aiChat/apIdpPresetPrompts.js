/**
 * Preset AP IDP chat prompts shown as quick-pick options.
 * - `heading` is what the user sees (button label + chat bubble).
 * - `prompt`  is the actual text sent to the AI.
 *
 * Order in this array == order in the UI.
 */
export const AP_IDP_PRESET_PROMPTS = [
  {
    heading: 'Generate a Client and Business profile for bank analyses',
    prompt:
      'Create a professional Client & Business Profile document with its complete structure for bank analysis purpose, tailored to AP IDP 4.0 norms.',
  },
  {
    heading: 'Am I eligible for AP IDP 4.0?',
    prompt:
      'Based on my business and owner profile, please check whether I am eligible under AP IDP 4.0. List the conditions I meet and the ones I may need to satisfy. Explain in layman language.',
  },
  {
    heading: 'What incentives can my business claim under AP IDP 4.0?',
    prompt:
      'Considering my legal structure, owner category and location, what incentives (capital subsidy, SGST reimbursement, interest subsidy, power, stamp duty, etc.) can my business claim under AP IDP 4.0? Explain in detail in layman language.',
  },
  {
    heading: 'Step-by-step procedure to apply for AP IDP 4.0',
    prompt:
      'Please explain the step-by-step procedure and the documents required for applying under AP IDP 4.0, in layman language.',
  },
  {
    heading: 'Documents required for AP IDP 4.0 application',
    prompt:
      'List all the documents required to apply for incentives under AP IDP 4.0, in layman language.',
  },
  {
    heading: 'Does my proposed business fall in the Negative / Ineligible list?',
    prompt:
      'Whether the proposed business mentioned above falls in the Negative / Ineligible list under AP IDP 4.0. Explain in detail in layman language.',
  },
  {
    heading: 'Potential red flags for incentive claim rejection',
    prompt:
      'What are the most common reasons or red flags why AP IDP 4.0 incentive claims get rejected, delayed, or recovered? Explain in detail in layman language.',
  },
  {
    heading: 'Common reasons for rejection by Implementing agency',
    prompt:
      'Please explain the common reasons why an AP IDP 4.0 file gets rejected by the Implementing agency, in layman language.',
  },
  {
    heading: 'Expected employment to be generated as per AP IDP 4.0 norms',
    prompt:
      'What is the expected employment to be generated for the proposed project as per AP IDP 4.0 norms? Explain in detail in layman language.',
  },
  {
    heading: 'Bank loan documents required',
    prompt:
      'What documents are required for the Bank manager when applying for a loan under AP IDP 4.0?',
  },
  {
    heading: 'Maximum project cost allowed under AP IDP 4.0',
    prompt:
      'What is the maximum project cost allowed under AP IDP 4.0, considering my sector and locality?',
  },
  {
    heading: 'Term loan and working capital limits',
    prompt:
      'What are the maximum Term Loan and Working Capital limits allowed under AP IDP 4.0 norms? Explain in detail in layman language.',
  },
];
