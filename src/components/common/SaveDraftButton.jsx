import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { saveDraftV2 } from '../../store/slices/draftSlice';
import toast from 'react-hot-toast';

const SaveDraftButton = ({ templateId, currentStep, currentFormData }) => {
  const dispatch = useDispatch();
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);
      if (!templateId) {
        throw new Error('Missing templateId');
      }

      // V2 Drafts module uses: { formType, formData } via POST /drafts
      await dispatch(saveDraftV2({
        formType: templateId,
        formData: currentFormData || {}
      })).unwrap();

      // Keep UX message the same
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
