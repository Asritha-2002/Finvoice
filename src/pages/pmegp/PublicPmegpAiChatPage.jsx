import PublicPmepgChrome from '../../components/schemeFinder/PublicPmepgChrome';
import PmegpAiChatView from '../../components/pmegp/aiChat/PmegpAiChatView';
import { PUBLIC_PMEGP_FORM_PATH } from '../../components/forms/scheme/pmegpSchemeMailConstants';

const PublicPmegpAiChatPage = () => {
  return (
    <PublicPmepgChrome>
      <div className="max-w-5xl mx-auto min-h-[60vh] flex flex-col">
        <PmegpAiChatView generatePath={PUBLIC_PMEGP_FORM_PATH} />
      </div>
    </PublicPmepgChrome>
  );
};

export default PublicPmegpAiChatPage;
