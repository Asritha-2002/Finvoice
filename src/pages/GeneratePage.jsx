/**
 * Generate Page
 * Form submission and Excel generation
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../hooks';
import {
  fetchTemplateById,
  selectSelectedTemplate,
  selectTemplateLoading,
} from '../store/slices/templateSlice';
import {
  applyFormData,
  createReport,
  selectGeneratedExcel,
  selectReportLoading,
  clearGeneratedExcel,
  setFormData,
  clearFormData,
} from '../store/slices/reportSlice';
import { deductReportCredit, selectReportCredits } from '../store/slices/walletSlice';
import { Button, Card, Loading } from '../components/common';
import FRCC1Form from '../components/forms/FRCC1Form';
import FRCC2Form from '../components/forms/FRCC2Form';
import FRCC3Form from '../components/forms/FRCC3Form';
import FRCC4Form from '../components/forms/FRCC4Form';
import FRCC5Form from '../components/forms/FRCC5Form';
import FRCC6Form from '../components/forms/FRCC6Form';
import { reportAPI } from '../api/endpoints';
import { downloadFile } from '../utils';
import toast from 'react-hot-toast';

const GeneratePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { user, logout } = useAuth();
  console.log('🎯 GeneratePage - user info:', user);
  
  const templateId = searchParams.get('templateId');
  const template = useSelector(selectSelectedTemplate);
  const generatedExcel = useSelector(selectGeneratedExcel);
  const loading = useSelector(selectTemplateLoading);
  const reportLoading = useSelector(selectReportLoading);
  const reportCredits = useSelector(selectReportCredits);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (templateId) {
      console.log('🎯 GeneratePage - fetching template:', templateId);
      dispatch(fetchTemplateById(templateId)).then(result => {
        console.log('📄 Template fetch result:', result);
      });
    }
    // Clear any existing Excel data when entering GeneratePage
    console.log('🧹 GeneratePage - clearing any existing Excel data for fresh start');
    dispatch(clearGeneratedExcel());
    dispatch(clearFormData());
    hasMounted.current = true;
  }, [templateId, dispatch]);

  const handleExcelGenerated = useCallback(async () => {
    try {
      console.log('🎯 [handleExcelGenerated] Starting background report creation process', user);
      
      // Check if user exists
      if (!user || (!user.id && !user._id)) {
        console.error('❌ [handleExcelGenerated] User not available for report creation');
        console.log('🔍 [handleExcelGenerated] User object:', user);
        return; // Skip report creation if no user
      }
      
      // Create report record in background - this doesn't block navigation
      const reportData = {
        title: template?.name || 'Generated Report',
        templateId: templateId,
        user_id: user.id || user._id,
        status: 'completed',
      };

      console.log('📝 [handleExcelGenerated] Creating report with data (background):', reportData);
      const createdReport = await dispatch(createReport(reportData)).unwrap();
      console.log('✅ [handleExcelGenerated] Report created successfully in background, ID:', createdReport._id);
      
      // Deduct credit
      console.log('💳 [handleExcelGenerated] Deducting report credit');
      dispatch(deductReportCredit());
      
    } catch (error) {
      console.error('❌ [handleExcelGenerated] Background report creation error:', error);
      // Don't show error toast since this is background operation
      console.log('❌ [handleExcelGenerated] Error message:', error.message);
    } finally {
      // Ensure processing state is cleared
      setIsProcessing(false);
    }
  }, [templateId, template, user, dispatch]);

  useEffect(() => {
    // Handle Excel generation complete - immediately navigate once base64 data is available
    if (generatedExcel && generatedExcel.data && generatedExcel.data.excelBase64 && hasMounted.current) {
      console.log('📢 [GeneratePage.useEffect] generatedExcel updated in Redux');
      console.log('📢 [GeneratePage.useEffect] generatedExcel object:', {
        success: generatedExcel?.success,
        message: generatedExcel?.message,
        hasData: !!generatedExcel?.data,
        fileName: generatedExcel?.data?.fileName,
        base64Length: generatedExcel?.data?.excelBase64?.length
      });
      
      // Small delay to ensure Redux state is fully updated before navigation
      console.log('🚀 [GeneratePage.useEffect] Scheduling navigation in 100ms to ensure Redux state is stable');
      setTimeout(() => {
        console.log('🚀 [GeneratePage.useEffect] Navigating to Stage1 with Excel data');
        toast.success('Excel generated successfully!');
        navigate(`/stage1?templateId=${templateId}`);
        
        // Skip background report creation for now to avoid user data issues
        // handleExcelGenerated();
        setIsProcessing(false);
      }, 100);
    }
  }, [generatedExcel, handleExcelGenerated, navigate, templateId]);

  const handleFormSubmit = async (formData) => {
    if (reportCredits <= 0) {
      toast.error('Insufficient credits. Please purchase more credits.');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Note: Raw formData is saved via onFormDataChange callback in form components (FRCC1Form, FRCC2Form, etc.)
      // This formData is the converted submissionData format
      
      // Apply form data to template and generate Excel
      await dispatch(applyFormData({ templateId, formData })).unwrap();
      // Note: navigation will happen automatically via useEffect when generatedExcel updates
    } catch (error) {
      toast.error(error || 'Failed to generate Excel');
      setIsProcessing(false); // Only reset on error
    }
  };

  const handleFormDataChange = (rawFormData) => {
    // Save raw form data to Redux for later editing
    console.log('💾 [GeneratePage] Saving raw form data to Redux:', rawFormData);
    dispatch(setFormData(rawFormData));
  };

  const handleDownloadExcel = () => {
    if (generatedExcel) {
      const url = reportAPI.getDownloadUrl(templateId, generatedExcel.fileName);
      downloadFile(url, generatedExcel.fileName);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (!templateId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="text-center">
          <i className="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Template Not Found
          </h3>
          <p className="text-gray-600 mb-4">
            Please select a template from the dashboard first.
          </p>
          <Button onClick={() => navigate('/dashboard')} variant="primary">
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Dashboard
          </Button>
        </Card>
      </div>
    );
  }

  if (loading) {
    return <Loading fullScreen text="Loading template..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Processing Overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="text-center max-w-sm">
            <Loading text="Processing your request..." />
            <p className="text-gray-600 mt-2">Generating Excel report...</p>
          </Card>
        </div>
      )}

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Button
                onClick={() => navigate('/dashboard')}
                variant="secondary"
                size="md"
                className="mr-4"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Back
              </Button>
              <i className="fas fa-file-excel text-green-600 text-2xl mr-3"></i>
              <h1 className="text-xl font-semibold text-gray-800">Generate Report</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button onClick={() => navigate('/reports')} variant="primary">
                <i className="fas fa-file-alt mr-2"></i>
                My Reports
              </Button>
              <div className="bg-gray-100 px-3 py-1 rounded-lg text-sm">
                <span className="font-medium">{reportCredits}</span> Credits
              </div>
              <span className="text-gray-700 font-medium">{user?.name}</span>
              <Button onClick={handleLogout} variant="danger">
                <i className="fas fa-sign-out-alt mr-2"></i>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Template Information */}
        {template && (
          <Card className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">
                  <i className="fas fa-info-circle mr-2"></i>
                  Template Details
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium text-gray-900">{template.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">ID:</span>
                    <span className="font-medium text-blue-600">{template.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Version:</span>
                    <span className="font-medium text-gray-900">{template.version}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Author:</span>
                    <span className="font-medium text-gray-900">{template.author}</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">
                  <i className="fas fa-cog mr-2"></i>
                  Properties
                </h3>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-sm">
                  {template.properties &&
                    Object.entries(template.properties).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium text-gray-900">{value}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Template Form (React Component) */}
        {(templateId === 'frcc1' || templateId === 'Format CC1') && (
          <FRCC1Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {(templateId === 'frcc2' || templateId === 'Format CC2') && (
          <FRCC2Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {(templateId === 'frcc3' || templateId === 'Format CC3') && (
          <FRCC3Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {(templateId === 'frcc4' || templateId === 'Format CC4') && (
          <FRCC4Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {(templateId === 'frcc5' || templateId === 'Format CC5') && (
          <FRCC5Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {(templateId === 'frcc6' || templateId === 'Format CC6') && (
          <FRCC6Form 
            onSubmit={handleFormSubmit}
            templateId={templateId}
            onFormDataChange={handleFormDataChange}
          />
        )}
        {templateId && 
         templateId !== 'frcc1' && templateId !== 'Format CC1' && 
         templateId !== 'frcc2' && templateId !== 'Format CC2' &&
         templateId !== 'frcc3' && templateId !== 'Format CC3' &&
         templateId !== 'frcc4' && templateId !== 'Format CC4' &&
         templateId !== 'frcc5' && templateId !== 'Format CC5' &&
         templateId !== 'frcc6' && templateId !== 'Format CC6' && (
          <Card title="Form Under Development" className="mb-6">
            <div className="text-center py-8 text-yellow-600">
              <i className="fas fa-construction text-4xl mb-3"></i>
              <p>Form for {templateId} is under development.</p>
              <p className="text-sm mt-2">Please select Format CC1 or Format CC2.</p>
            </div>
          </Card>
        )}
        {!templateId && (
          <Card title="No Template Selected" className="mb-6">
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-exclamation-circle text-4xl mb-3"></i>
              <p>No template selected. Please go back to the dashboard.</p>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
};

export default GeneratePage;
