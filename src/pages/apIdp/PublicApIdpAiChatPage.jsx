import PublicPmepgChrome from '../../components/schemeFinder/PublicPmepgChrome';
import ApIdpAiChatView from '../../components/apIdp/aiChat/ApIdpAiChatView';
import { PUBLIC_AP_IDP_FORM_PATH } from '../../components/forms/scheme/apIdpSchemeMailConstants';

const PublicApIdpAiChatPage = () => {
  return (
    <PublicPmepgChrome>
      <div className="max-w-5xl mx-auto min-h-[60vh] flex flex-col">
        <ApIdpAiChatView generatePath={PUBLIC_AP_IDP_FORM_PATH} />
      </div>
    </PublicPmepgChrome>
  );
};

export default PublicApIdpAiChatPage;
