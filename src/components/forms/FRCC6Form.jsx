import React, { useState } from 'react';

// CC6 Form - Based on format CC6.xlsx template structure (MOST COMPLEX)
// Finance section: H13, H14, H15, H66, H70 (multiple H-column inputs!)
// Audited: [16, 18-24, 26, 27, 29, 30, 32-35, 38, 42, 44]
// Provisional: [47-49, 51, 64, 67-69, 71, 72, 74-80, 83]
// Assumptions: [90-96, 98, 99, 102-106, 118]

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
  "Plant and Machinery": { headerRow: 135, dataStartRow: 135, maxItems: 10 },
  "Service Equipment": { headerRow: 145, dataStartRow: 145, maxItems: 10 },
  "Civil works & Shed Construction": { headerRow: 155, dataStartRow: 155, maxItems: 10 },
  "Land": { headerRow: 165, dataStartRow: 165, maxItems: 3 },
  "Electrical Items & fittings": { headerRow: 168, dataStartRow: 168, maxItems: 10 },
  "Electronic Items": { headerRow: 178, dataStartRow: 178, maxItems: 10 },
  "Furniture and Fittings": { headerRow: 188, dataStartRow: 188, maxItems: 10 },
  "Vehicles": { headerRow: 198, dataStartRow: 198, maxItems: 10 },
  "Live stock": { headerRow: 208, dataStartRow: 208, maxItems: 9 },
  "Other Assets": { headerRow: 217, dataStartRow: 217, maxItems: 10 }
};

const FRCC6Form = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    'General Information': initialData['General Information'] || {},
    'Means of Finance': initialData['Means of Finance'] || {},
    'Financial Years': initialData['Financial Years'] || {},
    'Provisional or Audited': initialData['Provisional or Audited'] || {},
    'New Term Loan Finance Details': initialData['New Term Loan Finance Details'] || {},
    'Fixed Assets Schedule': initialData['Fixed Assets Schedule'] || {
      'Plant and Machinery': { items: [], total: 0 },
      'Service Equipment': { items: [], total: 0 },
      'Civil works & Shed Construction': { items: [], total: 0 },
      'Land': { items: [], total: 0 },
      'Electrical Items & fittings': { items: [], total: 0 },
      'Electronic Items': { items: [], total: 0 },
      'Furniture and Fittings': { items: [], total: 0 },
      'Vehicles': { items: [], total: 0 },
      'Live stock': { items: [], total: 0 },
      'Other Assets': { items: [], total: 0 }
    }
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const sections = [
    { key: 'general', title: 'General Information' },
    { key: 'finance', title: 'Means of Finance' },
    { key: 'years', title: 'Financial Years' },
    { key: 'audited', title: 'Provisional or Audited' },
    { key: 'term', title: 'New Term Loan Finance Details' },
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
        'i3': 'Elite Manufacturing Corp',
        'i4': 'Company',
        'i5': 'Robert Wilson',
        'i6': 'Tech Park, Silicon Valley - 700001',
        'i7': 'Manufacturing sector',
        'i8': 'Manufacturing of Electronics'
      },
      'Means of Finance': {
        'i10': 'Yes',
        'i11': 'No',
        'i12': 25000000,
        'h13': 9.5,
        'h14': 0.3,
        'h15': 22,
        'i16': 'Yes'
      },
      'Financial Years': {
        'i18': '2024-25',
        'i19': '2025-26',
        'i20': '2026-27',
        'i21': '2027-28',
        'i22': '2028-29',
        'i23': '2029-30',
        'i24': '2030-31'
      },
      'Provisional or Audited': {
        'i26': 50000000, 'i27': 25000000, 'i28': 35000,
        'i29': 120000, 'i30': 1500000, 'i31': 16000000,
        'i32': 4000000, 'i33': 10000000, 'i34': 2500000,
        'i35': 9000000, 'i36': 4500000, 'i37': 3000000,
        'i38': 9500000, 'i40': 2200000, 'i41': 3800000,
        'i42': 600000, 'i43': 800000, 'i44': 1.08,
        'i47': 1500000, 'i48': 2000000, 'i49': 500000,
        'i50': 300000
      },
      'New Term Loan Finance Details': {
        'h66': 9.5,
        'i67': 5,
        'i68': 'EMI shared equally over loan Term period',
        'i69': 3,
        'h70': 1.0,
        'i71': 8,
        'i72': '2025-10-01'
      },
      'Fixed Assets Schedule': {
        'Plant and Machinery': { items: [{ description: 'Production Line', amount: 10000000 }], total: 10000000 },
        'Service Equipment': { items: [], total: 0 },
        'Civil works & Shed Construction': { items: [{ description: 'Factory Complex', amount: 15000000 }], total: 15000000 },
        'Land': { items: [{ description: 'Industrial Land', amount: 5000000 }], total: 5000000 },
        'Electrical Items & fittings': { items: [], total: 0 },
        'Electronic Items': { items: [], total: 0 },
        'Furniture and Fittings': { items: [{ description: 'Office Furniture', amount: 300000 }], total: 300000 },
        'Vehicles': { items: [{ description: 'Truck', amount: 1200000 }], total: 1200000 },
        'Live stock': { items: [], total: 0 },
        'Other Assets': { items: [], total: 0 }
      }
    });
  };

  const convertToExcelData = (data) => {
    const excelData = {};
    
    // Merge all section data directly since keys are already Excel cell references
    Object.values(data).forEach(section => {
      if (typeof section === 'object' && section !== null && section !== data['Fixed Assets Schedule']) {
        Object.assign(excelData, section);
      }
    });
    
    // Add Fixed Assets Schedule mappings
    Object.keys(fixedAssetsMapping).forEach(categoryTitle => {
      const mapping = fixedAssetsMapping[categoryTitle];
      const categoryData = data['Fixed Assets Schedule'][categoryTitle];
      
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

  const renderFixedAssetsSection = () => {
    const categories = [
      'Plant and Machinery',
      'Service Equipment', 
      'Civil works & Shed Construction',
      'Land',
      'Electrical Items & fittings',
      'Electronic Items',
      'Furniture and Fittings',
      'Vehicles',
      'Live stock',
      'Other Assets'
    ];
    
    const addItem = (category) => {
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
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 text-sm"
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
      { id: 'i3', label: 'Name of Firm', type: 'text', required: true },
      { id: 'i4', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true },
      { id: 'i5', label: 'Proprietor / Managing Partner / Managing Director', type: 'text', required: true },
      { id: 'i6', label: 'Firm address', type: 'textarea', required: true },
      { id: 'i7', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true },
      { id: 'i8', label: 'Nature of Business', type: 'text', required: true }
    ],
    finance: [
      { id: 'i10', label: 'Do you have working capital limit at present ?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i11', label: 'Are you going for Working capital limit Topup from present limit?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i12', label: 'Working capital Loan requirement', type: 'number', min: 0, required: true },
      { id: 'h13', label: 'Working capital loan interest', type: 'number', min: 0, max: 100, step: 0.01, required: true },
      { id: 'h14', label: 'Processing fees (Including GST)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'h15', label: 'Working capital (% on Turnover)', type: 'number', min: 15, max: 100, step: 0.01, required: true },
      { id: 'i16', label: 'Are you going for Fresh Term Loan in the Present Financial Year', type: 'select', options: ['Yes', 'No'], required: true }
    ],
    years: [
      { id: 'i18', label: '1st Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i19', label: '2nd Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i20', label: '3rd Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i21', label: '4th Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i22', label: '5th Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i23', label: '6th Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i24', label: '7th Financial year', type: 'select', options: generateFinancialYearOptions(), required: true }
    ],
    audited: [
      { id: 'i26', label: 'Turnover', type: 'number', min: 0, required: true },
      { id: 'i27', label: 'Opening Stock', type: 'number', min: 0, required: true },
      { id: 'i28', label: 'Direct Material & Expenses', type: 'number', min: 0, required: true },
      { id: 'i29', label: 'Closing Stock', type: 'number', min: 0, required: true },
      { id: 'i30', label: 'Non Operating Income', type: 'number', min: 0, required: true },
      { id: 'i31', label: 'Electricity', type: 'number', min: 0, required: true },
      { id: 'i32', label: 'Depreciation', type: 'number', min: 0, required: true },
      { id: 'i33', label: 'Rent', type: 'number', min: 0, required: true },
      { id: 'i34', label: 'Salaries & Wages', type: 'number', min: 0, required: true },
      { id: 'i35', label: 'Processing fees (Including GST)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'i36', label: 'Interest on CC / OD Loan', type: 'number', min: 0, required: true },
      { id: 'i37', label: 'Interest on Other loans', type: 'number', min: 0, required: true },
      { id: 'i38', label: 'Net Profit Before Tax', type: 'number', required: true },
      { id: 'i40', label: 'Net Capital (Opening capital +Net Profit -Drawings)', type: 'number', min: 0, required: true },
      { id: 'i41', label: 'Term Loans (Secured and Unsecured Loans Total)', type: 'number', min: 0, required: true },
      { id: 'i42', label: 'CC Loan Outstanding', type: 'number', min: 0, required: true },
      { id: 'i43', label: 'Other Current Liabilities', type: 'number', min: 0, required: true },
      { id: 'i44', label: 'Net Total Fixed Assets', type: 'number', min: 0, required: true },
      { id: 'i47', label: 'Investments', type: 'number', min: 0, required: true },
      { id: 'i48', label: 'Debtors', type: 'number', min: 0, required: true },
      { id: 'i49', label: 'Cash and Cash Equivalents', type: 'number', min: 0, required: true },
      { id: 'i50', label: 'Other Current Assets if any', type: 'number', min: 0, required: true }
    ],
    term: [
      { id: 'h66', label: 'Term Loan Rate of Interest(per annum)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'i67', label: 'Term Loan Tenure', type: 'number', min: 0, required: true },
      { id: 'i68', label: 'EMI or Principal Amount shared Equally over loan Term period', type: 'select', options: ['EMI shared equally over loan Term period', 'Principal amount shared Equally over Loan term period'], required: true },
      { id: 'i69', label: 'Moratorium period , if any (In months)', type: 'number', min: 0, required: true },
      { id: 'h70', label: 'Processing fees rate (Including GST)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'i71', label: 'No of Months EMI paid in First year of Term Loan', type: 'number', min: 0, required: true },
      { id: 'i72', label: 'From which month first EMI (New Term Loan) will be paid', type: 'date', required: true }
    ]
  };

  const currentSection = sections[currentStep];
  const currentFields = fieldsBySection[currentSection.key];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Format CC6 - Credit Assessment Report (Advanced)</h1>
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
    </div>
  );
};

export default FRCC6Form;
