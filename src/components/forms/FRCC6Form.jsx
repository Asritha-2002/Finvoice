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
  "Plant and Machinery": { headerRow: 131, dataStartRow: 131, maxItems: 10 },
  "Service Equipment": { headerRow: 141, dataStartRow: 141, maxItems: 10 },
  "Shed and Civil Works": { headerRow: 151, dataStartRow: 151, maxItems: 10 },
  "Land": { headerRow: 161, dataStartRow: 161, maxItems: 3 },
  "Electrical Items": { headerRow: 164, dataStartRow: 164, maxItems: 9 },
  "Electronic Items": { headerRow: 173, dataStartRow: 173, maxItems: 10 },
  "Furniture and Fittings": { headerRow: 183, dataStartRow: 183, maxItems: 10 },
  "Vehicles": { headerRow: 193, dataStartRow: 193, maxItems: 10 },
  "Computers": { headerRow: 203, dataStartRow: 203, maxItems: 9 },
  "Other Assets": { headerRow: 212, dataStartRow: 212, maxItems: 10 },
  "Other Assets (Nil Depreciation)": { headerRow: 222, dataStartRow: 222, maxItems: 10 }
};

const FRCC6Form = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    'General Information': initialData['General Information'] || {},
    'Means of Finance': initialData['Means of Finance'] || {},
    'Financial Years': initialData['Financial Years'] || {},
    'Audited Financial Statements': initialData['Audited Financial Statements'] || {},
    'Provisional Financial Statements': initialData['Provisional Financial Statements'] || {},
    'Assumptions': initialData['Assumptions'] || {},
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
    { key: 'provisional', title: 'Provisional Statements' },
    { key: 'assumptions', title: 'Assumptions' },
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
        'R3C2': 'Elite Manufacturing Corp',
        'R4C2': 'Company',
        'R5C2': 'Robert Wilson',
        'R6C2': 'Tech Park, Silicon Valley - 700001',
        'R7C2': 'Manufacturing sector',
        'R8C2': 'Manufacturing of Electronics'
      },
      'Means of Finance': {
        'R10C2': 'Yes',
        'R11C2': 25000000,
        'R13C2': 9.5,       // H13
        'R14C2': 0.3,       // H14
        'R15C2': 22,        // H15
        'R66C2': 9.5,       // H66 - CC6 specific
        'R70C2': 1.0        // H70 - CC6 specific
      },
      'Financial Years': {
        'R16C2': '2024-25',
        'R17C2': '2025-26',
        'R18C2': '2025-26',
        'R19C2': '2026-27',
        'R20C2': '2027-28'
      },
      'Audited Financial Statements': {
        'R16C2': 25000000, 'R18C2': 20000000, 'R19C2': 60000000,
        'R20C2': 22000000, 'R21C2': 90000, 'R22C2': 300000,
        'R23C2': 450000, 'R24C2': 500000, 'R26C2': 5000000,
        'R27C2': 1200000, 'R29C2': 8000000, 'R30C2': 15000000,
        'R32C2': 3000000, 'R33C2': 2000000, 'R34C2': 8000000,
        'R35C2': 3500000, 'R38C2': 7500000, 'R42C2': 2500000,
        'R44C2': 1500000
      },
      'Provisional Financial Statements': {
        'R47C2': 50000000, 'R48C2': 25000000, 'R49C2': 35000,
        'R51C2': 120000, 'R64C2': 1500000, 'R67C2': 16000000,
        'R68C2': 4000000, 'R69C2': 10000000, 'R71C2': 2500000,
        'R72C2': 9000000, 'R74C2': 4500000, 'R75C2': 3000000,
        'R76C2': 9500000, 'R77C2': 2200000, 'R78C2': 3800000,
        'R79C2': 600000, 'R80C2': 800000, 'R83C2': 1.08
      },
      'Assumptions': {
        'R90C2': 10, 'R91C2': 11, 'R92C2': 12, 'R93C2': 13,
        'R94C2': 1.05, 'R95C2': 1.08, 'R96C2': 1.1, 'R98C2': 15,
        'R99C2': 20, 'R102C2': 8, 'R103C2': 9, 'R104C2': 10,
        'R105C2': 11, 'R106C2': 12, 'R118C2': 25
      },
      'Fixed Assets Schedule': {
        'Plant and Machinery': { items: [{ description: 'Production Line', amount: 10000000 }], total: 10000000 },
        'Service Equipment': { items: [], total: 0 },
        'Shed and Civil Works': { items: [{ description: 'Factory Complex', amount: 15000000 }], total: 15000000 },
        'Land': { items: [{ description: 'Industrial Land', amount: 5000000 }], total: 5000000 },
        'Electrical Items': { items: [], total: 0 },
        'Electronic Items': { items: [], total: 0 },
        'Furniture and Fittings': { items: [{ description: 'Office Furniture', amount: 300000 }], total: 300000 },
        'Vehicles': { items: [{ description: 'Truck', amount: 1200000 }], total: 1200000 },
        'Computers': { items: [], total: 0 },
        'Other Assets': { items: [], total: 0 },
        'Other Assets (Nil Depreciation)': { items: [], total: 0 }
      }
    });
  };

  const convertToExcelData = (data) => {
    const excelData = {};
    
    // General Information
    excelData['i3'] = data['General Information']['R3C2'];
    excelData['i4'] = data['General Information']['R4C2'];
    excelData['i5'] = data['General Information']['R5C2'];
    excelData['i6'] = data['General Information']['R6C2'];
    excelData['i7'] = data['General Information']['R7C2'];
    excelData['i8'] = data['General Information']['R8C2'];
    
    // Means of Finance -> CC6 uses H13, H14, H15, H66, H70 (UNIQUE!)
    excelData['i10'] = data['Means of Finance']['R10C2'];
    excelData['i11'] = data['Means of Finance']['R11C2'];
    excelData['h13'] = data['Means of Finance']['R13C2'];
    excelData['h14'] = data['Means of Finance']['R14C2'];
    excelData['h15'] = data['Means of Finance']['R15C2'];
    excelData['h66'] = data['Means of Finance']['R66C2']; // CC6 specific
    excelData['h70'] = data['Means of Finance']['R70C2']; // CC6 specific
    
    // Financial Years -> CC6 uses R16-R20
    excelData['i16'] = data['Financial Years']['R16C2'];
    excelData['i17'] = data['Financial Years']['R17C2'];
    excelData['i18'] = data['Financial Years']['R18C2'];
    excelData['i19'] = data['Financial Years']['R19C2'];
    excelData['i20'] = data['Financial Years']['R20C2'];
    
    // Audited - Whitelist for CC6
    const auditedInputRows = [16, 18, 19, 20, 21, 22, 23, 24, 26, 27, 29, 30, 32, 33, 34, 35, 38, 42, 44];
    auditedInputRows.forEach(rowNum => {
      const key = `R${rowNum}C2`;
      if (data['Audited Financial Statements'][key] !== undefined) {
        excelData[`i${rowNum}`] = data['Audited Financial Statements'][key];
      }
    });
    
    // Provisional - Whitelist for CC6
    const provisionalInputRows = [47, 48, 49, 51, 64, 67, 68, 69, 71, 72, 74, 75, 76, 77, 78, 79, 80, 83];
    provisionalInputRows.forEach(rowNum => {
      const key = `R${rowNum}C2`;
      if (data['Provisional Financial Statements'][key] !== undefined) {
        excelData[`i${rowNum}`] = data['Provisional Financial Statements'][key];
      }
    });
    
    // Assumptions - Whitelist for CC6
    const assumptionInputRows = [90, 91, 92, 93, 94, 95, 96, 98, 99, 102, 103, 104, 105, 106, 118];
    assumptionInputRows.forEach(rowNum => {
      const key = `R${rowNum}C2`;
      if (data['Assumptions'][key] !== undefined) {
        excelData[`i${rowNum}`] = data['Assumptions'][key];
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
    const categories = Object.keys(formData['Fixed Assets Schedule']);
    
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
      { id: 'R3C2', label: 'Name of Firm', type: 'text', required: true },
      { id: 'R4C2', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true },
      { id: 'R5C2', label: 'Proprietor / MP / MD Name', type: 'text', required: true },
      { id: 'R6C2', label: 'Firm Address', type: 'textarea', required: true },
      { id: 'R7C2', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true },
      { id: 'R8C2', label: 'Nature of Business', type: 'text', required: true }
    ],
    finance: [
      { id: 'R10C2', label: 'Do you have working capital limit at present?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'R11C2', label: 'WC Loan Requirement (₹)', type: 'number', min: 0, required: true },
      { id: 'R13C2', label: 'WC Interest Rate (%)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'CC6: H13' },
      { id: 'R14C2', label: 'Processing Fee (%)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'CC6: H14' },
      { id: 'R15C2', label: 'WC % of Turnover', type: 'number', min: 15, max: 100, step: 0.01, required: true, note: 'CC6: H15' },
      { id: 'R66C2', label: 'Additional Rate 1 (%)', type: 'number', min: 0, step: 0.01, required: true, note: 'CC6: H66' },
      { id: 'R70C2', label: 'Additional Rate 2 (%)', type: 'number', min: 0, step: 0.01, required: true, note: 'CC6: H70' }
    ],
    years: [
      { id: 'R16C2', label: '1st Year (Audited)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R17C2', label: '2nd Year (Provisional)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R18C2', label: '3rd Year (Estimated)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R19C2', label: '4th Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'R20C2', label: '5th Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true }
    ],
    audited: [
      { id: 'R16C2', label: 'Turnover (₹)', type: 'number', min: 0, required: true },
      { id: 'R18C2', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R19C2', label: 'Direct Material (₹)', type: 'number', min: 0, required: true },
      { id: 'R20C2', label: 'Closing Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R21C2', label: 'Non Op Income (₹)', type: 'number', min: 0, required: true },
      { id: 'R22C2', label: 'Depreciation (₹)', type: 'number', min: 0, required: true },
      { id: 'R23C2', label: 'Electricity (₹)', type: 'number', min: 0, required: true },
      { id: 'R24C2', label: 'Rent (₹)', type: 'number', min: 0, required: true },
      { id: 'R26C2', label: 'Salaries (₹)', type: 'number', min: 0, required: true },
      { id: 'R27C2', label: 'Interest on Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'R29C2', label: 'Net Profit (₹)', type: 'number', required: true },
      { id: 'R30C2', label: 'Net Capital (₹)', type: 'number', min: 0, required: true },
      { id: 'R32C2', label: 'Term Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'R33C2', label: 'Liabilities (₹)', type: 'number', min: 0, required: true },
      { id: 'R34C2', label: 'Fixed Assets (₹)', type: 'number', min: 0, required: true },
      { id: 'R35C2', label: 'Investments (₹)', type: 'number', min: 0, required: true },
      { id: 'R38C2', label: 'Debtors (₹)', type: 'number', min: 0, required: true },
      { id: 'R42C2', label: 'Cash (₹)', type: 'number', min: 0, required: true },
      { id: 'R44C2', label: 'Other Assets (₹)', type: 'number', min: 0, required: true }
    ],
    provisional: [
      { id: 'R47C2', label: 'Turnover (₹)', type: 'number', min: 0, required: true },
      { id: 'R48C2', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R49C2', label: 'Non Op Income (₹)', type: 'number', min: 0, required: true },
      { id: 'R51C2', label: 'Depreciation (₹)', type: 'number', min: 0, required: true },
      { id: 'R64C2', label: 'Net Profit (₹)', type: 'number', required: true },
      { id: 'R67C2', label: 'Net Capital (₹)', type: 'number', min: 0, required: true },
      { id: 'R68C2', label: 'Term Loans (₹)', type: 'number', min: 0, required: true },
      { id: 'R69C2', label: 'Liabilities (₹)', type: 'number', min: 0, required: true },
      { id: 'R71C2', label: 'Fixed Assets (₹)', type: 'number', min: 0, required: true },
      { id: 'R72C2', label: 'Investments (₹)', type: 'number', min: 0, required: true },
      { id: 'R74C2', label: 'Stock (₹)', type: 'number', min: 0, required: true },
      { id: 'R75C2', label: 'Debtors (₹)', type: 'number', min: 0, required: true },
      { id: 'R76C2', label: 'Cash (₹)', type: 'number', min: 0, required: true },
      { id: 'R77C2', label: 'Advances (₹)', type: 'number', min: 0, required: true },
      { id: 'R78C2', label: 'Loans & Advances (₹)', type: 'number', min: 0, required: true },
      { id: 'R79C2', label: 'Prepaid Exp (₹)', type: 'number', min: 0, required: true },
      { id: 'R80C2', label: 'Other Assets (₹)', type: 'number', min: 0, required: true },
      { id: 'R83C2', label: 'Growth Rate', type: 'number', min: 0, step: 0.01, required: true }
    ],
    assumptions: [
      { id: 'R90C2', label: 'Credit Period (Days)', type: 'number', min: 0, required: true },
      { id: 'R91C2', label: 'Debtors Days 1', type: 'number', min: 0, required: true },
      { id: 'R92C2', label: 'Debtors Days 2', type: 'number', min: 0, required: true },
      { id: 'R93C2', label: 'Debtors Days 3', type: 'number', min: 0, required: true },
      { id: 'R94C2', label: 'Rate 1', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R95C2', label: 'Rate 2', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R96C2', label: 'Rate 3', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R98C2', label: 'Stock Days 1', type: 'number', min: 0, required: true },
      { id: 'R99C2', label: 'Stock Days 2', type: 'number', min: 0, required: true },
      { id: 'R102C2', label: 'Growth 1 (%)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R103C2', label: 'Growth 2 (%)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R104C2', label: 'Growth 3 (%)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R105C2', label: 'Growth 4 (%)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R106C2', label: 'Growth 5 (%)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'R118C2', label: 'Final Assumption', type: 'number', min: 0, step: 0.01, required: true }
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
