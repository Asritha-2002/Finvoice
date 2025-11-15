import React, { useState } from 'react';

// CC3 Form - Based on format CC3.xlsx template structure
// Finance section: H13, H14, H15 (same as CC4)
// Financial years: R17-R21 (same as CC4)
// Audited: [23, 25-28, 30-32, 34, 35, 40, 41, 43]
// Provisional: [46-50, 62, 64-75]
// Assumptions: [82-85, 87-90]
// Fixed Assets: Row 105

const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start}-${(start + 1).toString().slice(-2)}`);
  }
  options.unshift('Sept to Mar 2025-26');
  options.push('Apr to Sept 2025-26');
  return options;
};

const FRCC3Form = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    'General Information': initialData['General Information'] || {},
    'Means of Finance': initialData['Means of Finance'] || {},
    'Financial Years': initialData['Financial Years'] || {},
    'Audited Financial Statements': initialData['Audited Financial Statements'] || {},
    'Fixed Assets Schedule': initialData['Fixed Assets Schedule'] || {
      'Plant and Machinery': { items: [], total: 0 },
      'Service Equipment': { items: [], total: 0 },
      'Shed and Civil Works': { items: [], total: 0 },
      'Land': { items: [], total: 0 },
      'Electrical Items': { items: [], total: 0 },
      'Electronic Items': { items: [], total: 0 },
      'Furniture and Fittings': { items: [], total: 0 },
      'Vehicles': { items: [], total: 0 },
      'Computers': { items: [], total: 0 },
      'Other Assets': { items: [], total: 0 },
      'Capital WIP': { items: [], total: 0 }
    }
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAllSections, setShowAllSections] = useState(false);

  // Fixed Assets mapping configuration
  const fixedAssetsMapping = {
    "Plant and Machinery": { headerRow: 96, dataStartRow: 96, maxItems: 10 },
    "Service Equipment": { headerRow: 106, dataStartRow: 106, maxItems: 10 },
    "Shed and Civil Works": { headerRow: 116, dataStartRow: 116, maxItems: 10 },
    "Land": { headerRow: 126, dataStartRow: 126, maxItems: 3 },
    "Electrical Items": { headerRow: 129, dataStartRow: 129, maxItems: 9 },
    "Electronic Items": { headerRow: 138, dataStartRow: 138, maxItems: 9 },
    "Furniture and Fittings": { headerRow: 148, dataStartRow: 148, maxItems: 10 },
    "Vehicles": { headerRow: 158, dataStartRow: 158, maxItems: 10 },
    "Live Stock": { headerRow: 168, dataStartRow: 168, maxItems: 9 },
    "Other Assets": { headerRow: 177, dataStartRow: 177, maxItems: 10 },
    "Other Assets (Nil Depreciation)": { headerRow: 187, dataStartRow: 187, maxItems: 9 }
  };

  const sections = [
    { key: 'general', title: 'General Information' },
    { key: 'finance', title: 'Means of Finance' },
    { key: 'years', title: 'Financial Years' },
    { key: 'audited', title: 'Audited Statements' },
    { key: 'fixed', title: 'Fixed Assets Schedule' }
  ];

  const handleFieldChange = (sectionTitle, fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [sectionTitle]: {
        ...prev[sectionTitle],
        [fieldId]: value
      }
    }));
  };

  const fillTestData = () => {
    setFormData({
      'General Information': {
        'R2C2': 'Tech Solutions Ltd',
        'R4C2': 'Company',
        'R5C2': 'Sarah Johnson',
        'R6C2': 'Innovation Hub, Tech City - 560001',
        'R7C2': 'Service sector (with stock)',
        'R8C2': 'IT Services and Consulting'
      },
      'Means of Finance': {
        'R9C2': 'Yes',
        'R11C2': 18000000,
        'R13C2': 10.5,      // H13
        'R14C2': 0.5,       // H14
        'R15C2': 20         // H15
      },
      'Financial Years': {
        'R17C2': '2024-25',
        'R18C2': '2025-26',
        'R19C2': '2026-27',
        'R20C2': '2027-28'
      },
      'Audited Statements': {
        'R23C2': 18000000, 'R25C2': 15000000, 'R26C2': 50000000,
        'R27C2': 18000000, 'R28C2': 80000, 'R29C2': 360000,
        'R30C2': 250000, 'R31C2': 400000, 'R32C2': 450000,
        'R34C2': 4000000, 'R35C2': 1000000, 'R36C2': 5000000,
        'R40C2': 6500000, 'R41C2': 12000000, 'R42C2': 2800000,
        'R43C2': 800000, 'R123C2': 2000000
      },
      'Fixed Assets Schedule': {
        'Plant and Machinery': { items: [{ description: 'Server Equipment', amount: 8000000 }], total: 8000000 },
        'Service Equipment': { items: [], total: 0 },
        'Shed and Civil Works': { items: [{ description: 'Office Complex', amount: 12000000 }], total: 12000000 },
        'Land': { items: [{ description: 'Commercial Land', amount: 4000000 }], total: 4000000 },
        'Electrical Items': { items: [], total: 0 },
        'Electronic Items': { items: [], total: 0 },
        'Furniture and Fittings': { items: [{ description: 'Office Furniture', amount: 250000 }], total: 250000 },
        'Vehicles': { items: [{ description: 'Company Car', amount: 800000 }], total: 800000 },
        'Computers': { items: [], total: 0 },
        'Other Assets': { items: [], total: 0 },
        'Capital WIP': { items: [], total: 0 }
      }
    });
    setShowAllSections(true);
  };

  const convertToExcelData = (data) => {
    console.log('🔄 Converting form data to Excel format...');
    const excelData = {};
    
    try {
      // General Information
      excelData['i4'] = data['General Information']?.['R2C2'] || '';
      excelData['i5'] = data['General Information']?.['R4C2'] || '';
      excelData['i6'] = data['General Information']?.['R5C2'] || '';
      excelData['i7'] = data['General Information']?.['R6C2'] || '';
      excelData['i8'] = data['General Information']?.['R7C2'] || '';
      excelData['i9'] = data['General Information']?.['R8C2'] || '';
      
      // Means of Finance -> CC3 uses H13, H14, H15 (same as CC4)
      // Skip i10 (empty space in Excel)
      excelData['i11'] = data['Means of Finance']?.['R9C2'] || '';
      excelData['i12'] = data['Means of Finance']?.['R11C2'] || '';
      excelData['h13'] = data['Means of Finance']?.['R13C2'] || '';
      excelData['h14'] = data['Means of Finance']?.['R14C2'] || '';
      excelData['h15'] = data['Means of Finance']?.['R15C2'] || '';
      
      // Financial Years -> CC3 uses R17-R21 (same as CC4)
      excelData['i17'] = data['Financial Years']?.['R17C2'] || '';
      excelData['i18'] = data['Financial Years']?.['R18C2'] || '';
      excelData['i19'] = data['Financial Years']?.['R19C2'] || '';
      excelData['i20'] = data['Financial Years']?.['R20C2'] || '';
      // Skip i21
      
      // Audited - Whitelist for CC3 (turnover at i22, additional opening stock at i23)
      excelData['i22'] = data['Audited Statements']?.['R23C2'] || ''; // Turnover at i22
      excelData['i23'] = data['Audited Statements']?.['R123C2'] || ''; // Opening Stock (Additional) at i23
      const auditedInputRows = [25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 40, 41, 42, 43];
      auditedInputRows.forEach(rowNum => {
        const key = `R${rowNum}C2`;
        if (data['Audited Statements']?.[key] !== undefined) {
          excelData[`i${rowNum}`] = data['Audited Statements'][key];
        }
      });
      
      // Remove provisional and assumptions sections (after i45 are predefined)
      
      // Fixed Assets Schedule -> Map to specific cell ranges for CC3
      Object.entries(fixedAssetsMapping).forEach(([category, config]) => {
        const categoryData = data['Fixed Assets Schedule']?.[category];
        if (categoryData && categoryData.items && categoryData.items.length > 0) {
          // Add header
          excelData[`b${config.headerRow}`] = category;
          
          // Add items
          categoryData.items.forEach((item, index) => {
            if (index < config.maxItems) {
              const rowNum = config.dataStartRow + index;
              excelData[`d${rowNum}`] = item.description || '';
              excelData[`e${rowNum}`] = item.amount || '';
            }
          });
        }
      });
      
      console.log('✅ Excel data conversion completed:', Object.keys(excelData).length, 'cells');
      return excelData;
    } catch (error) {
      console.error('❌ Error in convertToExcelData:', error);
      throw new Error(`Failed to convert form data to Excel format: ${error.message}`);
    }
  };

  const handleSubmit = async () => {
    setIsProcessing(true);
    try {
      console.log('🚀 Starting form submission...');
      console.log('📊 Current formData:', formData);
      
      const excelData = convertToExcelData(formData);
      console.log('📊 Generated excelData:', excelData);
      
      const payload = {
        formData: {
          excelData,
          formData,
          additionalData: {
            'Fixed Assets Schedule': formData['Fixed Assets Schedule']
          }
        }
      };
      
      console.log('📦 Final payload:', payload);
      console.log('🔗 Calling onSubmit...');
      
      await onSubmit(payload);
      console.log('✅ onSubmit completed successfully');
    } catch (error) {
      console.error('❌ Form submission error:', error);
      console.error('❌ Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response?.data,
        status: error.response?.status
      });
      alert('Failed to submit form. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Cell mapping for display purposes
  const cellMapping = {
    // General Information
    'R2C2': 'i4',
    'R4C2': 'i5',
    'R5C2': 'i6',
    'R6C2': 'i7',
    'R7C2': 'i8',
    'R8C2': 'i9',
    
    // Means of Finance
    'R9C2': 'i11',
    'R11C2': 'i12',
    'R13C2': 'h13',
    'R14C2': 'h14',
    'R15C2': 'h15',
    
    // Financial Years
    'R17C2': 'i17',
    'R18C2': 'i18',
    'R19C2': 'i19',
    'R20C2': 'i20',
    
    // Audited Statements
    'R23C2': 'i22', 'R25C2': 'i25', 'R26C2': 'i26', 'R27C2': 'i27', 'R28C2': 'i28',
    'R30C2': 'i30', 'R31C2': 'i31', 'R32C2': 'i32', 'R34C2': 'i34', 'R35C2': 'i35',
    'R40C2': 'i40', 'R41C2': 'i41', 'R43C2': 'i43'
  };

  const renderField = (field, sectionTitle) => {
    const value = formData[sectionTitle]?.[field.id] || '';
    const excelCell = cellMapping[field.id] || field.id;
    
    return (
      <div key={field.id} className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        {field.type === 'select' ? (
          <select
            value={value}
            onChange={(e) => handleFieldChange(sectionTitle, field.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            required={field.required}
          >
            <option value="">Select...</option>
            {field.options.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        ) : field.type === 'textarea' ? (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(sectionTitle, field.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={3}
            required={field.required}
          />
        ) : field.type === 'computed' ? (
          <input
            type="text"
            value="Auto-calculated"
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100"
          />
        ) : (
          <input
            type={field.type}
            value={value}
            onChange={(e) => handleFieldChange(sectionTitle, field.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            min={field.min}
            max={field.max}
            step={field.step}
            required={field.required}
          />
        )}
        <div className="mt-1 text-xs text-gray-500">
          Cell: {excelCell}
          {field.note && <span className="ml-2">{field.note}</span>}
        </div>
      </div>
    );
  };

  const renderFixedAssetsSection = () => {
    const categories = Object.keys(formData['Fixed Assets Schedule']);
    
    const addItem = (category) => {
      const currentItems = formData['Fixed Assets Schedule'][category].items.length;
      const maxItems = fixedAssetsMapping[category]?.maxItems || 10;
      
      if (currentItems >= maxItems) {
        return; // Button should be disabled, but this is a safety check
      }
      
      setFormData(prev => ({
        ...prev,
        'Fixed Assets Schedule': {
          ...prev['Fixed Assets Schedule'],
          [category]: {
            ...prev['Fixed Assets Schedule'][category],
            items: [...prev['Fixed Assets Schedule'][category].items, { description: '', amount: 0 }]
          }
        }
      }));
    };
    
    const updateItem = (category, index, field, value) => {
      setFormData(prev => {
        const newItems = [...prev['Fixed Assets Schedule'][category].items];
        newItems[index] = { ...newItems[index], [field]: value };
        const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
        
        return {
          ...prev,
          'Fixed Assets Schedule': {
            ...prev['Fixed Assets Schedule'],
            [category]: { items: newItems, total }
          }
        };
      });
    };
    
    const deleteItem = (category, index) => {
      setFormData(prev => {
        const newItems = prev['Fixed Assets Schedule'][category].items.filter((_, i) => i !== index);
        const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
        
        return {
          ...prev,
          'Fixed Assets Schedule': {
            ...prev['Fixed Assets Schedule'],
            [category]: { items: newItems, total }
          }
        };
      });
    };
    
    return (
      <div className="space-y-6">
        {categories.map(category => (
          <div key={category} className="border border-gray-200 rounded-lg p-4">
            <h4 className="font-semibold text-gray-800 mb-3">{category}</h4>
            <div className="mb-3 text-xs text-gray-500">
              Header: B{fixedAssetsMapping[category]?.headerRow}, Items: D{fixedAssetsMapping[category]?.dataStartRow}-E{fixedAssetsMapping[category]?.dataStartRow + fixedAssetsMapping[category]?.maxItems - 1}
            </div>
            {formData['Fixed Assets Schedule'][category].items.map((item, idx) => {
              const rowNum = fixedAssetsMapping[category]?.dataStartRow + idx;
              return (
                <div key={idx} className="mb-2">
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="Description"
                      value={item.description}
                      onChange={(e) => updateItem(category, idx, 'description', e.target.value)}
                      className="col-span-7 px-3 py-2 border border-gray-300 rounded-md"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      value={item.amount}
                      onChange={(e) => updateItem(category, idx, 'amount', e.target.value)}
                      className="col-span-4 px-3 py-2 border border-gray-300 rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => deleteItem(category, idx)}
                      className="col-span-1 px-2 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                  <div className="text-xs text-gray-500 mt-1 ml-1">
                    Cells: D{rowNum}, E{rowNum}
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => addItem(category)}
              disabled={formData['Fixed Assets Schedule'][category].items.length >= (fixedAssetsMapping[category]?.maxItems || 10)}
              className={`mt-2 px-4 py-2 rounded-md text-sm ${
                formData['Fixed Assets Schedule'][category].items.length >= (fixedAssetsMapping[category]?.maxItems || 10)
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
            >
              + Add Item
            </button>
            <p className="mt-2 text-sm font-semibold text-gray-700">
              Total: ₹{formData['Fixed Assets Schedule'][category].total.toLocaleString('en-IN')}
            </p>
          </div>
        ))}
      </div>
    );
  };

  const fieldsBySection = {
    general: [
      { id: 'R2C2', label: 'Name of Firm', type: 'text', required: true },
      { id: 'R4C2', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true },
      { id: 'R5C2', label: 'Proprietor / MP / MD Name', type: 'text', required: true },
      { id: 'R6C2', label: 'Firm Address', type: 'textarea', required: true },
      { id: 'R7C2', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true },
      { id: 'R8C2', label: 'Nature of Business', type: 'text', required: true }
    ],
    finance: [
      { id: 'R9C2', label: 'Do you have working capital limit at present?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'R11C2', label: 'WC Loan Requirement (₹)', type: 'number', min: 0, required: true },
      { id: 'R13C2', label: 'WC Interest Rate (%)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'CC3: H13' },
      { id: 'R14C2', label: 'Processing Fee (%)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'CC3: H14' },
      { id: 'R15C2', label: 'WC % of Turnover', type: 'number', min: 15, max: 100, step: 0.01, required: true, note: 'CC3: H15' }
    ],
    years: [
      { id: 'R17C2', label: '1st Year (Audited)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R18C2', label: '2nd Year (Provisional)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R19C2', label: '3rd Year (Estimated)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R20C2', label: '4th Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true }
    ],
    audited: [
      { id: 'R23C2', label: 'Turnover (₹)', type: 'number', min: 0, required: true },
      { id: 'R25C2', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R26C2', label: 'Direct Material (₹)', type: 'number', min: 0, required: true },
      { id: 'R27C2', label: 'Closing Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R28C2', label: 'Non Op Income (₹)', type: 'number', min: 0, required: true },
      { id: 'R29C2', label: 'Rent (₹)', type: 'number', min: 0, required: true },
      { id: 'R30C2', label: 'Depreciation (₹)', type: 'number', min: 0, required: true },
      { id: 'R31C2', label: 'Electricity (₹)', type: 'number', min: 0, required: true },
      { id: 'R32C2', label: 'Other Expenses (₹)', type: 'number', min: 0, required: true },
      { id: 'R34C2', label: 'Salaries (₹)', type: 'number', min: 0, required: true },
      { id: 'R35C2', label: 'Interest on Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'R36C2', label: 'Current Liabilities (₹)', type: 'number', min: 0, required: true },
      { id: 'R40C2', label: 'Net Profit (₹)', type: 'number', required: true },
      { id: 'R41C2', label: 'Net Capital (₹)', type: 'number', min: 0, required: true },
      { id: 'R42C2', label: 'Cash and Cash Equivalents (₹)', type: 'number', min: 0, required: true },
      { id: 'R43C2', label: 'Term Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'R123C2', label: 'Opening Stock (Additional) (₹)', type: 'number', min: 0, required: true }
    ]
  };

  const currentSection = sections[currentStep];
  const currentFields = fieldsBySection[currentSection.key];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Format CC3 - Credit Assessment Report</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAllSections(!showAllSections)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {showAllSections ? 'Show Steps' : 'Show All'}
          </button>
          <button
            type="button"
            onClick={fillTestData}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Fill Test Data
          </button>
        </div>
      </div>

      {showAllSections ? (
        // Show all sections at once
        <div className="space-y-8">
          {sections.map((section, idx) => (
            <div key={section.key} className="border-t pt-6">
              <h2 className="text-2xl font-semibold mb-4 text-gray-700">{section.title}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.key === 'fixed' ? (
                  <div className="col-span-2">{renderFixedAssetsSection()}</div>
                ) : (
                  fieldsBySection[section.key]?.map(field => renderField(field, sections[idx].title))
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              {sections.map((section, idx) => (
                <div
                  key={section.key}
                  className={`text-xs ${idx === currentStep ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}
                >
                  {section.title}
                </div>
              ))}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / sections.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Current Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">{currentSection.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentSection.key === 'fixed' ? (
                <div className="col-span-2">{renderFixedAssetsSection()}</div>
              ) : (
                currentFields?.map(field => renderField(field, sections[currentStep].title))
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              className={`px-6 py-2 rounded-md ${currentStep === 0 ? 'bg-gray-300 cursor-not-allowed' : 'bg-gray-500 text-white hover:bg-gray-600'}`}
            >
              Previous
            </button>
            
            {currentStep === sections.length - 1 ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isProcessing}
                className={`px-6 py-2 rounded-md ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
              >
                {isProcessing ? 'Submitting...' : 'Submit Form'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => Math.min(sections.length - 1, prev + 1))}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Next
              </button>
            )}
          </div>

          <div className="text-center mt-4 text-sm text-gray-600">
            Step {currentStep + 1} of {sections.length}
          </div>
        </>
      )}

      {/* Submit button when showing all sections */}
      {showAllSections && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isProcessing}
            className={`px-6 py-2 rounded-md ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 text-white hover:bg-green-700'}`}
          >
            {isProcessing ? 'Submitting...' : 'Submit Form'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FRCC3Form;
