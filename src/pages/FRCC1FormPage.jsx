import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useAuth } from '../hooks';
import FRCC1Form from '../components/forms/FRCC1Form';
import toast from 'react-hot-toast';
import { selectFormData, applyFormData, setFormData, clearGeneratedExcel } from '../store/slices/reportSlice';

const FRCC1FormPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { templateId } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Get stored form data for edit mode
  const storedFormData = useSelector(selectFormData);
  const isEditMode = searchParams.get('mode') === 'edit';
  const reportId = searchParams.get('reportId');

  useEffect(() => {
    console.log('🔍 [FRCC1FormPage] Component mounted/updated');
    console.log('🔍 [FRCC1FormPage] isEditMode:', isEditMode);
    console.log('🔍 [FRCC1FormPage] reportId:', reportId);
    console.log('🔍 [FRCC1FormPage] storedFormData:', storedFormData);
    console.log('🔍 [FRCC1FormPage] storedFormData type:', typeof storedFormData);
    console.log('🔍 [FRCC1FormPage] storedFormData keys:', storedFormData ? Object.keys(storedFormData) : 'null');
    
    // Clear any existing generated Excel data when entering the form
    dispatch(clearGeneratedExcel());
  }, [isEditMode, reportId, storedFormData, dispatch]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleFormSubmit = async (formData) => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      console.log('📝 [FRCC1FormPage] Submitting form data:', formData);
      
      // Apply form data to template and generate Excel/HTML
      await dispatch(applyFormData({ 
        templateId: templateId || 'frcc1', 
        formData 
      })).unwrap();
      
      toast.success(isEditMode ? 'Report updated successfully!' : 'Form submitted successfully!');
      
      // Navigate to Stage1 to view the results
      setTimeout(() => {
        navigate(`/stage1?templateId=${templateId || 'frcc1'}&reportId=${reportId || 'temp'}`);
        setIsProcessing(false);
      }, 100);
      
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('Failed to submit form');
      setIsProcessing(false);
    }
  };

  const handleFormDataChange = (rawFormData) => {
    // Save raw form data to Redux for later editing
    console.log('💾 [FRCC1FormPage] Saving raw form data to Redux:', rawFormData);
    dispatch(setFormData(rawFormData));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <FRCC1Form 
        onSubmit={handleFormSubmit} 
        testMode={false}
        initialData={isEditMode ? storedFormData : null}
        isEditMode={isEditMode}
        reportId={reportId}
        isProcessing={isProcessing}
        onFormDataChange={handleFormDataChange}
      />
    </div>
  );
};

export default FRCC1FormPage;
