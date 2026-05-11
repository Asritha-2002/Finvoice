import { Link } from 'react-router-dom';
import { AP_IDP_GENERATE_PATH } from '../../forms/scheme/apIdpSchemeMailConstants';

const ChatEmptyState = ({ missingForm, apIdpFormPath = AP_IDP_GENERATE_PATH }) => {
  return (
    <div className="p-6 sm:p-10">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">AP IDP AI Assistance</h2>
        <p className="mt-2 text-sm text-gray-600">
          Ask questions and get answers strictly from the AP IDP 4.0 knowledge base and the
          details you submitted in your AP IDP form.
        </p>

        {missingForm ? (
          <div className="mt-4 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            AP IDP form data is missing. Please fill the AP IDP form first so the AI can answer
            using your details.
            <div className="mt-2">
              <Link to={apIdpFormPath} className="font-semibold underline">
                Go to AP IDP Form
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-sm text-gray-700">
            Start by asking something like:
            <ul className="list-disc ml-5 mt-2 space-y-1 text-gray-600">
              <li>Which incentives under AP IDP 4.0 apply to my category and project size?</li>
              <li>Which documents are required based on my legal structure?</li>
              <li>What are the eligibility conditions that match my profile?</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatEmptyState;
