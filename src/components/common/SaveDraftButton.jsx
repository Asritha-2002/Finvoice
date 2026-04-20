import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { saveDraftV2 } from '../../store/slices/draftSlice';
import toast from 'react-hot-toast';

const SaveDraftButton = ({ templateId, currentStep, currentFormData }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSaving, setIsSaving] = useState(false);
  const draftIdFromUrl = searchParams.get('draftId');
  const forceNewDraft =
    searchParams.get('newDraft') === '1' || searchParams.get('newDraft') === 'true';

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);
      if (!templateId) {
        throw new Error('Missing templateId');
      }

      // newDraft: must create a new server row, not update an older draft of the same template
      const result = await dispatch(saveDraftV2({
        formType: templateId,
        formData: currentFormData || {},
        draftId: forceNewDraft ? undefined : draftIdFromUrl || undefined,
      })).unwrap();

      const saved = result?.data ?? result;
      if (saved?._id && (forceNewDraft || !draftIdFromUrl)) {
        navigate(
          `/generate?templateId=${encodeURIComponent(templateId)}&draftId=${saved._id}`,
          { replace: true }
        );
      }

      toast.success('Draft saved successfully!');
    } catch (err) {
      toast.error(err || 'Failed to save draft. Please check your network.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button 
      onClick={handleSaveDraft} 
      disabled={isSaving}
      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 mr-3 transition-colors text-sm font-medium"
      type="button" // Important: prevents form submission triggers
    >
      {isSaving ? 'Saving...' : 'Save Draft'}
    </button>
  );
};

export default SaveDraftButton;
