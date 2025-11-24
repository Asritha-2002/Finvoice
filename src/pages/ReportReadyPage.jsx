import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Card } from '../components/common';
import { Download, CheckCircle } from 'lucide-react';
import { reportAPI } from '../api/endpoints';

const ReportReadyPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { fileId, fullReportFileName, fullReportUrl } = location.state || {};

  const handleDownload = () => {
    console.log('Downloading report with fileId:', fileId);
    if (fileId) {
      const downloadUrl = reportAPI.getAIReportDownloadUrl(fileId);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fullReportFileName || 'full-report.pdf';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  if (!fileId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <div className="p-6 text-center">
            <p className="text-red-600">No report data found. Please go back and try again.</p>
            <Button onClick={handleGoBack} className="mt-4">
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-lg">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <h2 className="text-2xl text-green-700 mb-4">Your Final Report is Ready!</h2>
          
          <p className="text-gray-600 mb-6">
            Your AI-enhanced full report has been generated successfully.
            Click the download button below to get your PDF report.
          </p>

          <div className="space-y-4">
            <Button
              onClick={handleDownload}
              variant="primary"
              size="lg"
              className="w-full flex items-center justify-center gap-2"
            >
              <Download className="h-5 w-5" />
              Download Report
            </Button>

            <p className="text-sm text-gray-500">
              If the download doesn't start automatically, click the download button above.
            </p>
          </div>

          <div className="pt-4 border-t mt-6">
            <Button
              onClick={handleGoBack}
              variant="outline"
              className="w-full"
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ReportReadyPage;