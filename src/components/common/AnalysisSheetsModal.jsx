import React, { useState, useEffect } from 'react';
import { XMarkIcon, InformationCircleIcon } from '@heroicons/react/24/outline';
import { pricingAPI } from '../../api/endpoints';
import { Button, Loading } from '../common';
import toast from 'react-hot-toast';

/**
 * Analysis Sheets Modal for Term Loans
 * Collects user preferences for optional analysis sheets and extra data
 */
const AnalysisSheetsModal = ({ 
  isOpen, 
  onClose, 
  templateId, 
  onConfirm 
}) => {
  const [loading, setLoading] = useState(true);
  const [analysisSheets, setAnalysisSheets] = useState([]);
  const [selections, setSelections] = useState({});
  const [extraData, setExtraData] = useState({
    sensitivity: {
      sellingPriceDecrease: 10, // Default 10%
      directExpensesIncrease: 10 // Default 10%
    },
    bep: {
      productManufactured: '',
      sellingPricePerUnit: '',
      sellingPriceGrowth: '',
      plantCapacity: ''
    }
  });

  useEffect(() => {
    if (isOpen && templateId) {
      fetchAnalysisConfig();
    }
  }, [isOpen, templateId]);

  const fetchAnalysisConfig = async () => {
    try {
      setLoading(true);
      const response = await pricingAPI.getTemplatePricing(templateId);
      const sheets = response.data.analysis_sheets || [];
      setAnalysisSheets(sheets);
      
      // Initialize selections
      const initialSelections = {};
      sheets.forEach(sheet => {
        initialSelections[sheet.sheet_name] = sheet.required || false;
      });
      setSelections(initialSelections);
    } catch (error) {
      console.error('Failed to fetch analysis config:', error);
      toast.error('Failed to load analysis options');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (sheetName) => {
    const sheet = analysisSheets.find(s => s.sheet_name === sheetName);
    if (sheet?.required) return; // Cannot toggle required sheets

    setSelections(prev => ({
      ...prev,
      [sheetName]: !prev[sheetName]
    }));
  };

  const handleExtraDataChange = (section, field, value) => {
    setExtraData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSubmit = () => {
    // Validate BEP data if BEP is selected and not service sector
    if (templateId !== 'TERM_LOAN_SERVICE_WITHOUT_STOCK' && (selections['BEP analysis'] || selections['BEP'])) {
      const { productManufactured, sellingPricePerUnit, plantCapacity } = extraData.bep;
      if (!productManufactured || !sellingPricePerUnit || !plantCapacity) {
        toast.error('Please fill all BEP details');
        return;
      }
    }

    onConfirm({
      selectedSheets: Object.keys(selections).filter(name => selections[name]),
      allSelections: selections,
      extraData
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Additional Analysis for Term Loan
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            {loading ? (
              <div className="py-10 flex justify-center">
                <Loading />
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-sm text-gray-500">
                  Please select the additional analysis reports you would like to include in your final project report.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysisSheets
                    .filter(sheet => sheet.is_visible !== false)
                    .map((sheet) => (
                    <div 
                      key={sheet.sheet_name}
                      className={`relative flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                        selections[sheet.sheet_name] 
                          ? 'border-primary-500 bg-primary-50' 
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => handleToggle(sheet.sheet_name)}
                    >
                      <div className="flex items-center h-5">
                        <input
                          type="checkbox"
                          checked={selections[sheet.sheet_name] || false}
                          disabled={sheet.required}
                          onChange={() => {}} // Handled by parent div onClick
                          className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                      </div>
                      <div className="ml-3 text-sm flex-1">
                        <div className="flex justify-between items-center">
                          <label className="font-medium text-gray-700">
                            {sheet.display_name}
                          </label>
                          {sheet.amount_display && (
                            <span className="text-xs font-bold text-primary-600">
                              {sheet.amount_display}
                            </span>
                          )}
                        </div>
                        {sheet.required && (
                          <span className="text-xs text-gray-400 font-normal">(Required)</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sensitivity Analysis Extra Data */}
                {selections['Sensitivity Analysis'] && analysisSheets.find(s => s.sheet_name === 'Sensitivity Analysis')?.is_visible !== false && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                      <InformationCircleIcon className="h-4 w-4 mr-1" />
                      Sensitivity Analysis Parameters
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Selling Price Decrease (%)
                        </label>
                        <input
                          type="number"
                          value={extraData.sensitivity.sellingPriceDecrease}
                          onChange={(e) => handleExtraDataChange('sensitivity', 'sellingPriceDecrease', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="e.g. 10"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Direct Expenses Increase (%)
                        </label>
                        <input
                          type="number"
                          value={extraData.sensitivity.directExpensesIncrease}
                          onChange={(e) => handleExtraDataChange('sensitivity', 'directExpensesIncrease', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="e.g. 10"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* BEP Extra Data */}
                {templateId !== 'TERM_LOAN_SERVICE_WITHOUT_STOCK' && 
                 ((selections['BEP analysis'] && analysisSheets.find(s => s.sheet_name === 'BEP analysis')?.is_visible !== false) || 
                  (selections['BEP'] && analysisSheets.find(s => s.sheet_name === 'BEP')?.is_visible !== false)) && (
                  <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-100">
                    <h4 className="text-sm font-semibold text-green-800 mb-3 flex items-center">
                      <InformationCircleIcon className="h-4 w-4 mr-1" />
                      Breakeven Point (BEP) Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Product Manufactured (Units)
                        </label>
                        <select
                          value={extraData.bep.productManufactured}
                          onChange={(e) => handleExtraDataChange('bep', 'productManufactured', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                          <option value="">Select Unit</option>
                          <option value="Nos">Nos</option>
                          <option value="Kgs">Kgs</option>
                          <option value="Meters">Meters</option>
                          <option value="Liters">Liters</option>
                          <option value="Tons">Tons</option>
                          <option value="Units">Units</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Selling Price per Unit (₹)
                        </label>
                        <input
                          type="number"
                          value={extraData.bep.sellingPricePerUnit}
                          onChange={(e) => handleExtraDataChange('bep', 'sellingPricePerUnit', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="e.g. 100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Selling Price Growth (%)
                        </label>
                        <input
                          type="number"
                          value={extraData.bep.sellingPriceGrowth}
                          onChange={(e) => handleExtraDataChange('bep', 'sellingPriceGrowth', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="e.g. 5"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Plant Operating Capacity per Month
                        </label>
                        <input
                          type="number"
                          value={extraData.bep.plantCapacity}
                          onChange={(e) => handleExtraDataChange('bep', 'plantCapacity', e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                          placeholder="e.g. 1000"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <Button
              onClick={handleSubmit}
              className="w-full sm:ml-3 sm:w-auto"
              disabled={loading}
            >
              Continue to Payment
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisSheetsModal;
