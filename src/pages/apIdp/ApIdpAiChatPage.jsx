import ClientLayout from '../../components/layouts/ClientLayout';
import ApIdpAiChatView from '../../components/apIdp/aiChat/ApIdpAiChatView';
import { AP_IDP_GENERATE_PATH } from '../../components/forms/scheme/apIdpSchemeMailConstants';

const ApIdpAiChatPage = () => {
  return (
    <ClientLayout wideContent shellStyle={{ backgroundColor: '#F8F8FF' }}>
      <ApIdpAiChatView generatePath={AP_IDP_GENERATE_PATH} />
    </ClientLayout>
  );
};

export default ApIdpAiChatPage;
