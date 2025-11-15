/**
 * Reports Page
 * View all generated reports
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../hooks';
import {
  fetchReports,
  deleteReport,
  selectReports,
  selectReportLoading,
} from '../store/slices/reportSlice';
import { Button, Card, Loading, Modal } from '../components/common';
import { reportAPI } from '../api/endpoints';
import { formatDate, formatDateTime, downloadFile } from '../utils';
import toast from 'react-hot-toast';

const ReportsPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, logout } = useAuth();
  const reports = useSelector(selectReports);
  const loading = useSelector(selectReportLoading);
  
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, reportId: null });

  useEffect(() => {
    dispatch(fetchReports());
  }, [dispatch]);

  const handleLogout = () => {
    logout();
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  const handleViewReport = (reportId) => {
    navigate(`/stage3?id=${reportId}`);
  };

  const handleDownloadReport = (report) => {
    if (report.file_name) {
      const url = reportAPI.getDownloadUrl(report.template_id, report.file_name);
      downloadFile(url, report.file_name);
      toast.success('Downloading report...');
    } else {
      toast.error('No file available for download');
    }
  };

  const confirmDelete = (reportId) => {
    setDeleteModal({ isOpen: true, reportId });
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteReport(deleteModal.reportId)).unwrap();
      toast.success('Report deleted successfully');
      setDeleteModal({ isOpen: false, reportId: null });
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      completed: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      failed: 'bg-red-100 text-red-700',
      processing: 'bg-blue-100 text-blue-700',
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
        {status}
      </span>
    );
  };

  if (loading) {
    return <Loading fullScreen text="Loading reports..." />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm border-b border-blue-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-6">
              <Button
                onClick={() => navigate('/dashboard')}
                variant="secondary"
                size="md"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <i className="fas fa-file-alt text-white text-lg"></i>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                    My Reports
                  </h1>
                  <p className="text-sm text-gray-500">Manage and view your Excel reports</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="font-semibold text-gray-700">{reports.length}</span>
                  <span className="text-gray-600 text-sm">Reports</span>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-white/60 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-400 to-blue-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-white text-sm"></i>
                </div>
                <span className="text-gray-700 font-medium">{user?.name}</span>
              </div>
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
        {reports.length === 0 ? (
          <Card className="text-center py-16">
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i className="fas fa-folder-open text-4xl text-gray-300"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Reports Yet</h3>
              <p className="text-gray-600 mb-6">
                Generate your first report from the dashboard
              </p>
              <Button onClick={() => navigate('/dashboard')} variant="primary">
                <i className="fas fa-plus mr-2"></i>
                Generate Report
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {reports.map((report) => (
              <Card
                key={report._id}
                className="hover:shadow-xl transition-all duration-200 animate-fade-in"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-green-100 to-green-200 rounded-lg flex items-center justify-center">
                        <i className="fas fa-file-excel text-green-600 text-xl"></i>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {report.template_name}
                        </h3>
                        <p className="text-sm text-gray-500">
                          Created {formatDateTime(report.created_at)}
                        </p>
                      </div>
                      {getStatusBadge(report.status)}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500 block">Template ID</span>
                        <span className="font-medium text-gray-900">{report.template_id}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">File Name</span>
                        <span className="font-medium text-gray-900">
                          {report.file_name || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Last Modified</span>
                        <span className="font-medium text-gray-900">
                          {formatDate(report.updated_at)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">Status</span>
                        <span className="font-medium text-gray-900 capitalize">
                          {report.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-2 ml-4">
                    <Button
                      onClick={() => handleViewReport(report._id)}
                      variant="primary"
                      size="sm"
                    >
                      <i className="fas fa-eye mr-2"></i>
                      View
                    </Button>
                    <Button
                      onClick={() => handleDownloadReport(report)}
                      variant="success"
                      size="sm"
                    >
                      <i className="fas fa-download mr-2"></i>
                      Download
                    </Button>
                    <Button
                      onClick={() => confirmDelete(report._id)}
                      variant="danger"
                      size="sm"
                    >
                      <i className="fas fa-trash mr-2"></i>
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, reportId: null })}
        title="Delete Report"
        footer={
          <div className="flex space-x-3 justify-end">
            <Button
              onClick={() => setDeleteModal({ isOpen: false, reportId: null })}
              variant="secondary"
            >
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" loading={loading}>
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-gray-700">
          Are you sure you want to delete this report? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default ReportsPage;
