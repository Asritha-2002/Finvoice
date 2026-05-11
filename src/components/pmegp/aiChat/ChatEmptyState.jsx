import { Link } from 'react-router-dom';
import { PMEGP_GENERATE_PATH } from '../../forms/scheme/pmegpSchemeMailConstants';

const ChatEmptyState = ({ missingForm, pmegpFormPath = PMEGP_GENERATE_PATH }) => {
  return (
    <div className="p-6 sm:p-10">
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900">PMEGP AI Assistance</h2>
        <p className="mt-2 text-sm text-gray-600">
          Ask questions and get answers strictly from your uploaded PMEGP PDF knowledge base and your PMEGP form details.
        </p>

        {missingForm ? (
          <div className="mt-4 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            PMEGP form data is missing. Please fill the PMEGP form first so the AI can answer using your details.
            <div className="mt-2">
              <Link to={pmegpFormPath} className="font-semibold underline">
                Go to PMEGP Form
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-sm text-gray-700">
            Start by asking something like:
            <ul className="list-disc ml-5 mt-2 space-y-1 text-gray-600">
              <li>What subsidy amount applies to my category and project cost?</li>
              <li>Which documents are required based on my situation?</li>
              <li>What are the eligibility conditions that match my profile?</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatEmptyState;

