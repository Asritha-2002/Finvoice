import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { saveDraft } from '../../store/slices/reportSlice';
import toast from 'react-hot-toast';

const SaveDraftButton = ({ templateId, currentStep, currentFormData }) => {
  const dispatch = useDispatch();
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);
      await dispatch(saveDraft({
        templateId,
        currentStep,
        formData: currentFormData
      })).unwrap();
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
