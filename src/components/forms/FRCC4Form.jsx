import React, { useState } from 'react';

// CC4 Form - Based on format CC4.xlsx template structure
// Finance section: H13, H14, H15 (different from CC2!)
// Audited input rows: [23, 24, 25, 26, 27, 28, 31, 32, 33, 34, 36, 37, 38, 43, 44]
// Provisional input rows: [46, 48, 49, 50, 51, 58, 59, 60, 61, 64, 65, 66, 67, 68]
// Assumptions input rows: [80]

const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start}-${(start + 1).toString().slice(-2)}`);
  }
  options.unshift('Sept to Mar 2025-26');
  options.push('Apr to Sept 2025-26');
  return options;
};

const fixedAssetsMapping = {
  "Plant and Machinery": { headerRow: 82, dataStartRow: 82, maxItems: 10 },
  "Service Equipment": { headerRow: 92, dataStartRow: 92, maxItems: 10 },
  "Shed and Civil Works": { headerRow: 102, dataStartRow: 102, maxItems: 10 },
  "Land": { headerRow: 112, dataStartRow: 112, maxItems: 3 },
  "Electrical Items": { headerRow: 115, dataStartRow: 115, maxItems: 9 },
  "Electronic Items": { headerRow: 124, dataStartRow: 124, maxItems: 10 },
  "Furniture and Fittings": { headerRow: 134, dataStartRow: 134, maxItems: 10 },
  "Vehicles": { headerRow: 144, dataStartRow: 144, maxItems: 10 },
  "Computers": { headerRow: 154, dataStartRow: 154, maxItems: 9 },
  "Other Assets": { headerRow: 163, dataStartRow: 163, maxItems: 10 },
  "Other Assets (Nil Depreciation)": { headerRow: 173, dataStartRow: 173, maxItems: 10 }
};

const FRCC4Form = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    'General Information': initialData['General Information'] || {},
    'Means of Finance': initialData['Means of Finance'] || {},
    'Financial Years': initialData['Financial Years'] || {},
    'Audited Statements': initialData['Audited Statements'] || {},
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
      'Other Assets (Nil Depreciation)': { items: [], total: 0 }
    }
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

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
        'R3C2': 'ACME Industries LLP',
        'R4C2': 'LLP',
        'R5C2': 'John Doe',
        'R6C2': 'Industrial Area, City - 500001',
        'R7C2': 'Manufacturing sector',
        'R8C2': 'Manufacturing of Industrial Equipment'
      },
      'Means of Finance': {
        'i10': 'No',
        'i11': 'No',
        'i12': 15000000,
        'h13': 11,        // Interest rate
        'h14': 1.0,       // Processing fee
        'h15': 18         // Working capital %
      },
      'Financial Years': {
        'i17': '2024-25',
        'i18': '2025-26',
        'i19': '2025-26',
        'i20': '2026-27',
        'i21': '2027-28'
      },
      'Audited Statements': {
        'i22': 150000000, 'i23': 50000000, 'i24': 16000000,
        'i25': 75000, 'i26': 200000, 'i27': 350000,
        'i28': 3500000, 'i29': 900000, 'i30': 6500000,
        'i31': 10000000, 'i32': 2500000, 'i33': 1200000,
        'i34': 6000000, 'i36': 2200000, 'i37': 500000,
        'i38': 40000000, 'i39': 18000000, 'i40': 28000,
        'i43': 80000, 'i44': 175000, 'i45': 900000,
        'i46': 12000000
      },
      'Fixed Assets Schedule': {
        'Plant and Machinery': { items: [{ description: 'CNC Machine', amount: 2000000 }], total: 2000000 },
        'Service Equipment': { items: [], total: 0 },
        'Shed and Civil Works': { items: [{ description: 'Factory Building', amount: 5000000 }], total: 5000000 },
        'Land': { items: [], total: 0 },
        'Electrical Items': { items: [], total: 0 },
        'Electronic Items': { items: [], total: 0 },
        'Furniture and Fittings': { items: [{ description: 'Office Furniture', amount: 150000 }], total: 150000 },
        'Vehicles': { items: [], total: 0 },
        'Computers': { items: [], total: 0 },
        'Other Assets': { items: [], total: 0 },
        'Other Assets (Nil Depreciation)': { items: [], total: 0 }
      }
    });
  };

  const convertToExcelData = (data) => {
    const excelData = {};
    
    // General Information -> I3-I8
    excelData['i3'] = data['General Information']['R3C2'];
    excelData['i4'] = data['General Information']['R4C2'];
    excelData['i5'] = data['General Information']['R5C2'];
    excelData['i6'] = data['General Information']['R6C2'];
    excelData['i7'] = data['General Information']['R7C2'];
    excelData['i8'] = data['General Information']['R8C2'];
    
    // Means of Finance -> CC4 uses i10-i12, h13-h15
    excelData['i10'] = data['Means of Finance']['i10'];
    excelData['i11'] = data['Means of Finance']['i11'];
    excelData['i12'] = data['Means of Finance']['i12'];
    excelData['h13'] = data['Means of Finance']['h13'];
    excelData['h14'] = data['Means of Finance']['h14'];
    excelData['h15'] = data['Means of Finance']['h15'];
    
    // Financial Years -> CC4 uses i17-i21
    excelData['i17'] = data['Financial Years']['i17'];
    excelData['i18'] = data['Financial Years']['i18'];
    excelData['i19'] = data['Financial Years']['i19'];
    excelData['i20'] = data['Financial Years']['i20'];
    excelData['i21'] = data['Financial Years']['i21'];
    
    // Audited - Use the new ixx mapping
    excelData['i22'] = data['Audited Statements']['i22'];
    excelData['i23'] = data['Audited Statements']['i23'];
    excelData['i24'] = data['Audited Statements']['i24'];
    excelData['i25'] = data['Audited Statements']['i25'];
    excelData['i26'] = data['Audited Statements']['i26'];
    excelData['i27'] = data['Audited Statements']['i27'];
    excelData['i28'] = data['Audited Statements']['i28'];
    excelData['i29'] = data['Audited Statements']['i29'];
    excelData['i30'] = data['Audited Statements']['i30'];
    excelData['i31'] = data['Audited Statements']['i31'];
    excelData['i32'] = data['Audited Statements']['i32'];
    excelData['i33'] = data['Audited Statements']['i33'];
    excelData['i34'] = data['Audited Statements']['i34'];
    excelData['i36'] = data['Audited Statements']['i36'];
    excelData['i37'] = data['Audited Statements']['i37'];
    excelData['i38'] = data['Audited Statements']['i38'];
    excelData['i39'] = data['Audited Statements']['i39'];
    excelData['i40'] = data['Audited Statements']['i40'];
    excelData['i43'] = data['Audited Statements']['i43'];
    excelData['i44'] = data['Audited Statements']['i44'];
    excelData['i45'] = data['Audited Statements']['i45'];
    excelData['i46'] = data['Audited Statements']['i46'];
    
    // Fixed Assets Schedule - CC4 uses d82-e200 range
    const fixedAssetsData = data['Fixed Assets Schedule'];
    if (fixedAssetsData) {
      // Add Fixed Assets Schedule mappings
      Object.keys(fixedAssetsMapping).forEach(categoryTitle => {
        const mapping = fixedAssetsMapping[categoryTitle];
        const categoryData = fixedAssetsData[categoryTitle];
        
        if (categoryData && categoryData.items) {
          categoryData.items.forEach((item, index) => {
            if (index < mapping.maxItems) {
              const row = mapping.dataStartRow + index;
              excelData[`d${row}`] = item.description || '';
              excelData[`e${row}`] = item.amount || 0;
            }
          });
        }
      });
    }
    
    return excelData;
  };

  const handleSubmit = async () => {
    setIsProcessing(true);
    try {
      const excelData = convertToExcelData(formData);
      
      const payload = {
        formData: {
          excelData,
          formData,
          additionalData: {
            'Fixed Assets Schedule': formData['Fixed Assets Schedule']
          }
        }
      };
      
      await onSubmit(payload);
    } catch (error) {
      console.error('Form submission error:', error);
      alert('Failed to submit form. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const renderField = (field, sectionTitle) => {
    const value = formData[sectionTitle]?.[field.id] || '';
    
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
        {field.note && <p className="text-xs text-gray-500 mt-1">{field.note}</p>}
      </div>
    );
  };

  const renderFixedAssetsSection = (section) => {
    const categories = Object.keys(formData['Fixed Assets Schedule']);
    
    const maxItems = {
      'Plant and Machinery': 10,
      'Service Equipment': 10,
      'Shed and Civil Works': 10,
      'Land': 3,
      'Electrical Items': 9,
      'Electronic Items': 10,
      'Furniture and Fittings': 10,
      'Other Assets': 9, // Live stock
      'Other Assets (Nil Depreciation)': 10
    };
    
    const addItem = (category) => {
      const currentItems = formData['Fixed Assets Schedule'][category].items.length;
      const maxAllowed = maxItems[category] || Infinity;
      
      if (currentItems >= maxAllowed) {
        alert(`Maximum ${maxAllowed} items allowed for ${category}`);
        return;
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
            {formData['Fixed Assets Schedule'][category].items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 mb-2">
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
            ))}
            <button
              type="button"
              onClick={() => addItem(category)}
              className={`mt-2 px-4 py-2 text-sm rounded-md ${
                formData['Fixed Assets Schedule'][category].items.length >= (maxItems[category] || Infinity)
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              }`}
              disabled={formData['Fixed Assets Schedule'][category].items.length >= (maxItems[category] || Infinity)}
            >
              + Add Item ({formData['Fixed Assets Schedule'][category].items.length}/{maxItems[category] || '∞'})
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
      { id: 'R3C2', label: 'Name of Firm', type: 'text', required: true },
      { id: 'R4C2', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true },
      { id: 'R5C2', label: 'Proprietor / MP / MD Name', type: 'text', required: true },
      { id: 'R6C2', label: 'Firm Address', type: 'textarea', required: true },
      { id: 'R7C2', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true },
      { id: 'R8C2', label: 'Nature of Business', type: 'text', required: true }
    ],
    finance: [
      { id: 'i10', label: 'Do you have working capital limit at present?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i11', label: 'Are you going for Working capital limit Topup from present limit?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i12', label: 'Working Capital Loan Requirement (₹)', type: 'number', min: 0, required: true },
      { id: 'h13', label: 'Working Capital Loan Interest (Annual %)', type: 'number', min: 0, max: 100, step: 0.01, required: true },
      { id: 'h14', label: 'Processing Fees (Including GST) (₹)', type: 'number', min: 0, required: true },
      { id: 'h15', label: 'Working Capital (% of Turnover)', type: 'number', min: 15, max: 100, step: 0.01, required: true }
    ],
    years: [
      { id: 'i17', label: '1st Financial Year (Audited)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i18', label: '2nd Financial Year (Provisional)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i19', label: '3rd Financial Year (Estimated)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i20', label: '4th Financial Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i21', label: '5th Financial Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true }
    ],
    audited: [
      { id: 'i22', label: 'Turnover (₹)', type: 'number', min: 0, required: true },
      { id: 'i23', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'i24', label: 'Direct Material & Expenses (₹)', type: 'number', min: 0, required: true },
      { id: 'i25', label: 'Closing Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'i26', label: 'Non Operating Income (₹)', type: 'number', min: 0, required: true },
      { id: 'i27', label: 'Electricity (₹)', type: 'number', min: 0, required: true },
      { id: 'i28', label: 'Depreciation (₹)', type: 'number', min: 0, required: true },
      { id: 'i29', label: 'Rent (₹)', type: 'number', min: 0, required: true },
      { id: 'i30', label: 'Salaries & Wages (₹)', type: 'number', min: 0, required: true },
      { id: 'i31', label: 'Processing Fees (Including GST) (₹)', type: 'number', min: 0, required: true },
      { id: 'i32', label: 'Interest on CC / OD Loan (₹)', type: 'number', min: 0, required: true },
      { id: 'i33', label: 'Interest on Other Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'i34', label: 'Net Profit Before Tax (₹)', type: 'number', required: true },
      { id: 'i36', label: 'Net Capital (Opening + Profit - Drawings) (₹)', type: 'number', min: 0, required: true },
      { id: 'i37', label: 'Term Loans (Secured + Unsecured Total) (₹)', type: 'number', min: 0, required: true },
      { id: 'i38', label: 'CC Loan Outstanding (₹)', type: 'number', min: 0, required: true },
      { id: 'i39', label: 'Other Current Liabilities (₹)', type: 'number', min: 0, required: true },
      { id: 'i40', label: 'Net Total Fixed Assets (₹)', type: 'number', min: 0, required: true },
      { id: 'i43', label: 'Investments (₹)', type: 'number', min: 0, required: true },
      { id: 'i44', label: 'Debtors (₹)', type: 'number', min: 0, required: true },
      { id: 'i45', label: 'Cash and Cash Equivalents (₹)', type: 'number', min: 0, required: true },
      { id: 'i46', label: 'Other Current Assets (₹)', type: 'number', min: 0, required: true }
    ]
  };

  const currentSection = sections[currentStep];
  const currentFields = fieldsBySection[currentSection.key];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Format CC4 - Credit Assessment Report</h1>
        <button
          type="button"
          onClick={fillTestData}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Fill Test Data
        </button>
      </div>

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
            <div className="col-span-2">{renderFixedAssetsSection(currentSection)}</div>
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
    </div>
  );
};

export default FRCC4Form;
