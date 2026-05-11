import ClientLayout from '../../components/layouts/ClientLayout';
import PmegpAiChatView from '../../components/pmegp/aiChat/PmegpAiChatView';
import { PMEGP_GENERATE_PATH } from '../../components/forms/scheme/pmegpSchemeMailConstants';

const PmegpAiChatPage = () => {
  return (
    <ClientLayout wideContent shellStyle={{ backgroundColor: '#F8F8FF' }}>
      <PmegpAiChatView generatePath={PMEGP_GENERATE_PATH} />
    </ClientLayout>
  );
};

export default PmegpAiChatPage;
