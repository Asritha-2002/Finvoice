/**
 * Stage 1 Page
 * PDF viewer - Shows final calculated results from generated PDF file
 */

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Button, Loading } from '../components/common';
import { reportAPI } from '../api/endpoints';
import { downloadFile } from '../utils';
import { deductAICredits } from '../store/slices/walletSlice';
import toast from 'react-hot-toast';

const Stage1Page = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isGeneratingFullReport, setIsGeneratingFullReport] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [hasDisplayed, setHasDisplayed] = useState(false);
  const dispatch = useDispatch();

  const reportId = searchParams.get('reportId');
  const templateId = searchParams.get('templateId');

  // Get PDF data from Redux
  const generatedExcel = useSelector(state => state.report.generatedExcel);
  const formData = useSelector(state => state.report.formData); // Get saved form data
  const pdfBase64 = generatedExcel?.data?.pdfBase64;
  const pdfFileName = generatedExcel?.data?.pdfFileName;
  const htmlContent = generatedExcel?.data?.htmlContent;
  const htmlJsonData = generatedExcel?.data?.htmlJsonData; // JSON data extracted from HTML
  const generatedFileName = generatedExcel?.data?.fileName;

  useEffect(() => {
    console.log('🚀 [Stage1Page.useEffect] Effect triggered');
    console.log('📋 [Stage1Page.useEffect] reportId:', reportId);
    console.log('📋 [Stage1Page.useEffect] templateId:', templateId);
    console.log('📋 [Stage1Page.useEffect] htmlContent available:', !!htmlContent);
    console.log('📋 [Stage1Page.useEffect] htmlJsonData available:', !!htmlJsonData);
    console.log('📋 [Stage1Page.useEffect] pdfBase64 available:', !!pdfBase64);
    console.log('📋 [Stage1Page.useEffect] hasDisplayed:', hasDisplayed);

    // Log JSON data if available
    if (htmlJsonData) {
      console.log('📊 [Stage1Page] HTML JSON Data:', htmlJsonData);
      console.log('📊 [Stage1Page] Number of cells:', Object.keys(htmlJsonData.data || {}).length);
      console.log('📊 [Stage1Page] Sample data:', {
        sheetName: htmlJsonData.sheetName,
        timestamp: htmlJsonData.timestamp,
        firstFewCells: Object.entries(htmlJsonData.data || {}).slice(0, 5)
      });
      // Make it available globally for easy access from browser console
      window.reportJsonData = htmlJsonData;
      console.log('💡 [Stage1Page] JSON data available as window.reportJsonData');
      console.log('💡 [Stage1Page] Example: window.reportJsonData.data["R1C1"]');
    }

    // Skip if already displayed to prevent re-running
    if (hasDisplayed) {
      console.log('🔒 [Stage1Page.useEffect] Content already displayed, skipping...');
      return;
    }

    // Only render if HTML content is available from API
    if (htmlContent) {
      console.log('✅ [Stage1Page.useEffect] HTML content available - PROCEEDING to displayHTMLContent');
      setFileName(pdfFileName || 'FinalWorkings');
      setHasDisplayed(true); // Mark as displayed
      displayHTMLContent(htmlContent);
    } else {
      console.log('❌ [Stage1Page.useEffect] No HTML content available');
      setIsLoading(false);
      // Show error after a short delay
      setTimeout(() => {
        if (!htmlContent && !hasDisplayed) {
          toast.error('No HTML report data available');
        }
      }, 1000);
    }
  }, [reportId, templateId, htmlContent, pdfFileName, hasDisplayed]);

  const displayHTMLContent = (htmlString) => {
    try {
      console.log('🌐 [displayHTMLContent] Starting HTML display');
      console.log('🌐 [displayHTMLContent] HTML content length:', htmlString?.length);

      if (!htmlString) {
        console.error('❌ [displayHTMLContent] No HTML content provided');
        return;
      }

      // Display HTML content directly in the viewer container
      const viewerContainer = document.getElementById('pdf-viewer');
      if (viewerContainer) {
        // Create a sandbox iframe to contain the HTML
        const iframe = document.createElement('iframe');
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        iframe.style.display = 'block';
        iframe.title = 'Report Viewer';
        
        viewerContainer.innerHTML = '';
        viewerContainer.appendChild(iframe);
        
        // Write HTML content to iframe
        const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
        iframeDoc.open();
        iframeDoc.write(htmlString);
        iframeDoc.close();

        console.log('✅ [displayHTMLContent] HTML content displayed successfully');
        setIsLoading(false);
      } else {
        console.error('❌ [displayHTMLContent] Viewer container not found');
        setIsLoading(false);
      }
    } catch (error) {
      console.error('❌ [displayHTMLContent] Error displaying HTML:', error);
      toast.error('Failed to display report');
      setIsLoading(false);
    }
  };

  const displayPDFFromBase64 = (base64Data, fileName) => {
    try {
      console.log('📄 [displayPDFFromBase64] Starting PDF display');
      console.log('📄 [displayPDFFromBase64] Base64 data length:', base64Data?.length);
      console.log('📄 [displayPDFFromBase64] File name:', fileName);

      if (!base64Data) {
        console.error('❌ [displayPDFFromBase64] No base64 data provided');
        return;
      }

      // Convert base64 to blob
      const binary = atob(base64Data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      console.log('📎 [displayPDFFromBase64] PDF blob URL created:', blobUrl);

      // Create seamless PDF viewer (no controls, looks like normal page)
      const pdfContainer = document.getElementById('pdf-viewer');
      if (pdfContainer) {
        pdfContainer.innerHTML = `
          <div style="width: 100%; height: 100%; position: relative; background: white;">
            <iframe
              src="${blobUrl}"
              style="width: 100%; height: 100%; border: none; display: block;"
              title="Report Viewer"
            ></iframe>
          </div>
        `;

        // Make download function available (for Edit Report button if needed)
        window.downloadPDFFile = () => {
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = fileName || 'FinalWorkings.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        };

        console.log('✅ [displayPDFFromBase64] PDF viewer created successfully');
      }

      setTimeout(() => {
        setIsLoading(false);
      }, 200);

    } catch (error) {
      console.error('❌ [displayPDFFromBase64] Error:', error);
      toast.error('Failed to display report: ' + error.message);
      setIsLoading(false);
    }
  };

  const handleProceed = () => {
    // Navigate to form page for editing
    navigate(`/form/${templateId}?mode=edit&reportId=${reportId}`);
  };

  const handleDownloadExcel = () => {
    try {
      // Get Excel base64 data from the generated Excel data
      console.log('⬇️ [handleDownloadExcel] Initiating Excel download', generatedExcel);
      const excelBase64 = generatedExcel?.data?.excelBase64;
      const excelFileName = generatedExcel?.data?.fileName || 'report.xlsx';

      console.log('⬇️ [handleDownloadExcel] Excel base64 length:', excelBase64?.length);

      if (!excelBase64) {
        toast.error('Excel data not available for download');
        return;
      }

      // Convert base64 to blob
      const binary = atob(excelBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const blob = new Blob([bytes], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const blobUrl = URL.createObjectURL(blob);

      // Create a temporary link to trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = excelFileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      URL.revokeObjectURL(blobUrl);

      toast.success('Excel file downloaded successfully');
    } catch (error) {
      console.error('Error downloading Excel:', error);
      toast.error('Failed to download Excel file');
    }
  };

  const handleGenerateFullReport = async () => {
    try {
      setIsGeneratingFullReport(true);
      toast.loading('Generating full AI-enhanced report... This may take 2-3 minutes.', { 
        duration: 600000, // 3 minutes
        id: 'fullReportGeneration' 
      });

      console.log('🚀 Generating full AI report with form data:', formData);

      // Call the full report generation API
      const result = await reportAPI.generateFullReport(templateId, formData);

      toast.dismiss('fullReportGeneration');

      if (result.success && result.data.fileId) {
        toast.success('Full AI report generated successfully!');
        
        // Redirect to report ready page with download data
        navigate('/report-ready', {
          state: {
            fileId: result.data.fileId,
            fullReportFileName: result.data.fullReportFileName,
            fullReportUrl: result.data.fullReportUrl
          }
        });
        
        console.log('✅ Redirected to report ready page:', result.data.fullReportFileName);
        
        // Deduct 100 credits from wallet (handled on backend, update local state)
        dispatch(deductAICredits());
      } else {
        throw new Error('Full report generation failed');
      }
    } catch (error) {
      toast.dismiss('fullReportGeneration');
      console.error('❌ Error generating full report:', error);
      toast.error(error.message || 'Failed to generate full AI report');
    } finally {
      setIsGeneratingFullReport(false);
    }
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white">
        <Button
          onClick={() => navigate('/dashboard')}
          variant="secondary"
          size="sm"
        >
          <i className="fas fa-arrow-left mr-2"></i>
          Back to Dashboard
        </Button>
        {/* <Button onClick={handleProceed} variant="primary" size="md">
          Edit Report
        </Button> */}
        <Button onClick={handleDownloadExcel} variant="outline" size="md">
          <i className="fas fa-download mr-2"></i>
          Download Excel
        </Button>
        <Button onClick={handleGenerateFullReport} variant="success" size="md" loading={isGeneratingFullReport}>
          <i className="fas fa-magic mr-2"></i>
          Generate Full AI Report (100 Credits)
        </Button>
        <div className="flex-1"></div>
        <small className="text-gray-600 ml-4">Final Report</small>
      </header>

      {/* Content Area - Clean display without PDF indicators */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
            <Loading text="Loading Report" />
          </div>
        )}
        
        {!isLoading && !htmlContent && (
          <div className="absolute inset-0 bg-gray-50 flex items-center justify-center">
            <div className="text-center max-w-md">
              <i className="fas fa-file-alt text-6xl text-gray-400 mb-4"></i>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">Report Not Available</h3>
              <p className="text-gray-600 mb-4">
                Your HTML report is not available. Please try generating the report again.
              </p>
              <Button onClick={() => navigate('/dashboard')} variant="primary">
                <i className="fas fa-arrow-left mr-2"></i>
                Back to Dashboard
              </Button>
            </div>
          </div>
        )}
        
        {/* Clean viewer - HTML only */}
        {htmlContent && (
          <div
            id="pdf-viewer"
            className="w-full h-full"
            style={{
              minHeight: '500px',
              overflow: 'hidden'
            }}
          ></div>
        )}
      </div>
    </div>
  );
};

export default Stage1Page;
