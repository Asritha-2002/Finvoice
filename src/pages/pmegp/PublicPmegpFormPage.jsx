import PublicPmepgChrome from '../../components/schemeFinder/PublicPmepgChrome';
import PmegpSectionAForm from '../../components/forms/scheme/Pmegp';
import { PUBLIC_PMEGP_SCHEME_MAIL_PATH } from '../../components/forms/scheme/pmegpSchemeMailConstants';

/**
 * Public PMEGP form at `/schemes/pmegp` (no login, no app sidebar, no footer).
 */
const PublicPmegpFormPage = () => {
  return (
    <PublicPmepgChrome>
      <div className="max-w-4xl mx-auto pb-16">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            PMEGP — application details
          </h1>
          <p className="text-lg text-gray-600 font-['Inter'] max-w-2xl mx-auto">
            Complete this form without signing in. When you submit, we&apos;ll guide you through follow-up
            support and optional AI assistance based on official PMEGP guidance.
          </p>
        </div>

        <PmegpSectionAForm schemeMailPath={PUBLIC_PMEGP_SCHEME_MAIL_PATH} />
      </div>
    </PublicPmepgChrome>
  );
};

export default PublicPmegpFormPage;
