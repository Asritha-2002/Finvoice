/**
 * Stage 3 Page
 * Excel viewer/editor - View existing report
 */

import { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchReportById, uploadReportJson, selectCurrentReport } from '../store/slices/reportSlice';
import { Button, Loading } from '../components/common';
import toast from 'react-hot-toast';

const Stage3Page = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const luckysheetRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const reportId = searchParams.get('id');
  const currentReport = useSelector(selectCurrentReport);

  useEffect(() => {
    if (reportId) {
      loadReport();
    }
  }, [reportId]);

  const loadReport = async () => {
    try {
      setIsLoading(true);
      
      // Fetch report details
      const report = await dispatch(fetchReportById(reportId)).unwrap();
      
      // Load the Excel JSON data
      if (report.json_data) {
        initializeLuckysheet(report.json_data);
      } else {
        toast.error('Report data not found');
      }
    } catch (error) {
      console.error('Error loading report:', error);
      toast.error('Failed to load report');
    } finally {
      setIsLoading(false);
    }
  };

  const initializeLuckysheet = (data) => {
    if (window.luckysheet && luckysheetRef.current) {
      window.luckysheet.create({
        container: 'luckysheet',
        data: data,
        showinfobar: false,
        showtoolbar: true,
        showsheetbar: true,
        showstatisticBar: false,
        enableAddRow: true,
        enableAddCol: true,
        userInfo: false,
        myFolderUrl: '',
        title: `CA Report - ${currentReport?.template_name || 'View'}`,
        hook: {
          updated: function() {
            console.log('Data updated');
          }
        }
      });
    }
  };

  const handleUpdate = async () => {
    try {
      setIsUpdating(true);
      
      // Get current Luckysheet data
      const currentData = window.luckysheet.getAllSheets();
      
      // Upload the updated JSON to backend
      await dispatch(
        uploadReportJson({
          reportId,
          jsonData: currentData,
        })
      ).unwrap();
      
      toast.success('Report updated successfully!');
    } catch (error) {
      console.error('Error updating report:', error);
      toast.error('Failed to update report');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleGoBack = () => {
    navigate('/reports');
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white">
        <Button
          onClick={handleGoBack}
          variant="secondary"
          size="md"
        >
          ← Back to Reports
        </Button>
        <Button
          onClick={handleUpdate}
          variant="primary"
          size="md"
          loading={isUpdating}
        >
          Update Report
        </Button>
        <div className="flex-1"></div>
        <small className="text-gray-600">Excel Editor - Edit Mode</small>
      </header>

      {/* Luckysheet Container */}
      <div className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
            <Loading text="Loading Report" />
            <p className="mt-2 text-sm text-gray-600">Please wait...</p>
          </div>
        )}
        
        {isUpdating && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50">
            <Loading text="Updating Report" />
            <p className="mt-2 text-sm text-gray-600">Saving your changes...</p>
          </div>
        )}
        
        <div
          id="luckysheet"
          ref={luckysheetRef}
          className="w-full h-full"
        ></div>
      </div>
    </div>
  );
};

export default Stage3Page;
