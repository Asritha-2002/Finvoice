import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Card } from '../components/common';
import { Download, CheckCircle } from 'lucide-react';
import { reportAPI } from '../api/endpoints';

const ReportReadyPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { report_id, validation_status, message } = location.state || {};

  const handleGoBack = () => {
    navigate('/dashboard');
  };

  if (!report_id) {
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <div className="text-center p-8">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <CheckCircle className="h-20 w-20 text-green-500" />
              <div className="absolute -top-1 -right-1 h-6 w-6 bg-yellow-400 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-yellow-900">!</span>
              </div>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Report submitted to CA for validation
          </h2>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <p className="text-lg text-gray-700 mb-4">
              Your report has been sent for validation by our team.
            </p>
            <p className="text-gray-600">
              Once validation is complete, you will receive your report through email and you can download it from the <span className="font-semibold text-blue-600">"View All Reports"</span> page.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">What happens next?</h3>
            <div className="space-y-3 text-left">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-600 font-bold text-sm">1</span>
                </div>
                <p className="text-gray-600">Our team will validate your report for accuracy and completeness</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-600 font-bold text-sm">2</span>
                </div>
                <p className="text-gray-600">You'll receive an email notification once validation is complete</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-purple-600 font-bold text-sm">3</span>
                </div>
                <p className="text-gray-600">Download your report from "View All Reports" section anytime</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              onClick={() => navigate('/reports')}
              variant="primary"
              className="flex-1"
            >
              View All Reports
            </Button>
            <Button
              onClick={handleGoBack}
              variant="outline"
              className="flex-1"
            >
              Back to Dashboard
            </Button>
          </div>

          <p className="text-sm text-gray-500 mt-6">
            ⏱️ Validation typically takes 24-48 hours
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ReportReadyPage;