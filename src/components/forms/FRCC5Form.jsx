import React, { useState } from 'react';

// CC5 Form - Based on format CC5.xlsx template structure
// Finance section: H14, H15, H16 (DIFFERENT from CC2/CC4!)
// Audited input rows: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 44, 45, 46, 47]

const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start}-${(start + 1).toString().slice(-2)}`);
  }
  options.unshift('Sept to Mar 2025-26');
  options.push('Apr to Sept 2025-26');
  return options;
};

const FRCC5Form = ({ onSubmit, initialData = {} }) => {
  const [formData, setFormData] = useState({
    'General Information': initialData['General Information'] || {},
    'Means of Finance': initialData['Means of Finance'] || {},
    'Financial Years': initialData['Financial Years'] || {},
    'Audited Financial Statements': initialData['Audited Financial Statements'] || {},
    'Fixed Assets Schedule': initialData['Fixed Assets Schedule'] || {
      'Plant and Machinery': { items: [], total: 0 },
      'Shed and Civil Works': { items: [], total: 0 },
      'Land': { items: [], total: 0 },
      'Electrical Items': { items: [], total: 0 },
      'Electronic Items': { items: [], total: 0 },
      'Furniture and Fittings': { items: [], total: 0 },
      'Vehicles': { items: [], total: 0 },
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
    { key: 'audited', title: 'Audited Financial Statements' },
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
        'i3': 'Global Traders LLP',
        'i4': 'LLP',
        'i5': 'Jane Smith',
        'i6': 'Commercial Hub, Metro City - 600001',
        'i7': 'Trading sector',
        'i8': 'Trading in Consumer Goods'
      },
      'Means of Finance': {
        'i10': 'Yes',
        'i11': 'No',
        'i12': 15000000,
        'i13': 5000000,
        'h14': 10.5,
        'h15': 0.8,
        'h16': 20
      },
      'Financial Years': {
        'i18': '2024-25',
        'i19': '2025-26',
        'i20': '2026-27',
        'i21': '2027-28'
      },
      'Audited Financial Statements': {
        'i23': 45000000, 'i24': 18000000, 'i25': 55000000,
        'i26': 20000000, 'i27': 80000, 'i28': 250000,
        'i29': 400000, 'i30': 150000, 'i31': 4000000,
        'i32': 1000000, 'i33': 7000000, 'i34': 500000,
        'i35': 12000000, 'i37': 1500000, 'i38': 7000000,
        'i39': 2800000, 'i40': 800000, 'i44': 600000,
        'i45': 1000000, 'i46': 500000, 'i47': 200000
      },
    'Fixed Assets Schedule': {
      'Plant and Machinery': { 
        items: [
          { description: 'Drilling Machine', amount: 120000 },
          { description: 'Lathe Machine', amount: 95000 },
          { description: 'CNC Machine', amount: 350000 },
          { description: 'Hydraulic Press', amount: 175000 },
          { description: 'Cutting Machine', amount: 80000 },
          { description: 'Welding Machine', amount: 60000 },
          { description: 'Air Compressor', amount: 50000 },
          { description: 'Milling Machine', amount: 110000 },
          { description: 'Packaging Line', amount: 200000 },
          { description: 'Compressor Unit', amount: 45000 }
        ], 
        total: 120000 + 95000 + 350000 + 175000 + 80000 + 60000 + 50000 + 110000 + 200000 + 45000 
      },
      'Shed and Civil Works': { 
        items: [
          { description: 'Main Factory Shed', amount: 850000 },
          { description: 'Office Block', amount: 350000 },
          { description: 'Warehouse', amount: 420000 },
          { description: 'Compound Wall', amount: 125000 },
          { description: 'Water Drainage', amount: 75000 },
          { description: 'Security Cabin', amount: 55000 },
          { description: 'Road Pavement', amount: 95000 },
          { description: 'Painting and Flooring', amount: 65000 },
          { description: 'Roof Structure', amount: 140000 },
          { description: 'Restroom Construction', amount: 40000 }
        ], 
        total: 850000 + 350000 + 420000 + 125000 + 75000 + 55000 + 95000 + 65000 + 140000 + 40000 
      },
      'Land': { 
        items: [
          { description: 'Industrial Plot', amount: 2000000 },
          { description: 'Parking Area', amount: 150000 },
          { description: 'Boundary Wall', amount: 80000 }
        ], 
        total: 2000000 + 150000 + 80000 
      },
      'Electrical Items': { 
        items: [
          { description: 'Main Transformer', amount: 120000 },
          { description: 'Wiring and Cabling', amount: 40000 },
          { description: 'Control Panel', amount: 55000 },
          { description: 'UPS System', amount: 35000 },
          { description: 'Inverter', amount: 25000 },
          { description: 'Switchboards', amount: 18000 },
          { description: 'LED Lighting System', amount: 30000 },
          { description: 'CCTV Wiring', amount: 10000 },
          { description: 'Generator', amount: 90000 }
        ], 
        total: 120000 + 40000 + 55000 + 35000 + 25000 + 18000 + 30000 + 10000 + 90000 
      },
      'Electronic Items': { 
        items: [
          { description: 'Desktop Computers', amount: 60000 },
          { description: 'Printer', amount: 12000 },
          { description: 'Scanner', amount: 8000 },
          { description: 'Router and Modem', amount: 7000 },
          { description: 'Smart TV', amount: 35000 },
          { description: 'CCTV Camera', amount: 15000 },
          { description: 'Projector', amount: 25000 },
          { description: 'Server System', amount: 90000 },
          { description: 'Tablets', amount: 18000 },
          { description: 'Wireless Devices', amount: 10000 }
        ], 
        total: 60000 + 12000 + 8000 + 7000 + 35000 + 15000 + 25000 + 90000 + 18000 + 10000 
      },
      'Furniture and Fittings': { 
        items: [
          { description: 'Office Chairs', amount: 12000 },
          { description: 'Executive Desk', amount: 18000 },
          { description: 'Conference Table', amount: 25000 },
          { description: 'Storage Cabinets', amount: 10000 },
          { description: 'Display Units', amount: 15000 },
          { description: 'Partitions', amount: 9000 },
          { description: 'Reception Desk', amount: 18000 },
          { description: 'Visitor Sofa', amount: 20000 },
          { description: 'Cupboards', amount: 8000 },
          { description: 'Book Shelf', amount: 7000 }
        ], 
        total: 12000 + 18000 + 25000 + 10000 + 15000 + 9000 + 18000 + 20000 + 8000 + 7000 
      },
      'Vehicles': { 
        items: [
          { description: 'Company Car', amount: 600000 },
          { description: 'Delivery Van', amount: 850000 },
          { description: 'Forklift', amount: 300000 },
          { description: 'Pickup Truck', amount: 450000 },
          { description: 'Bike', amount: 90000 },
          { description: 'Tractor', amount: 275000 },
          { description: 'Mini Truck', amount: 350000 },
          { description: 'Auto Loader', amount: 180000 },
          { description: 'Electric Vehicle', amount: 400000 },
          { description: 'Spare Van', amount: 250000 }
        ], 
        total: 600000 + 850000 + 300000 + 450000 + 90000 + 275000 + 350000 + 180000 + 400000 + 250000 
      },
      'Other Assets': { 
        items: [
          { description: 'Cows', amount: 40000 },
          { description: 'Goats', amount: 15000 },
          { description: 'Sheep', amount: 12000 },
          { description: 'Buffaloes', amount: 60000 },
          { description: 'Horses', amount: 80000 },
          { description: 'Pigs', amount: 10000 },
          { description: 'Chickens', amount: 5000 },
          { description: 'Fish Stock', amount: 7000 },
          { description: 'Beehives', amount: 3000 }
        ], 
        total: 40000 + 15000 + 12000 + 60000 + 80000 + 10000 + 5000 + 7000 + 3000 
      },
      'Other Assets (Nil Depreciation)': { 
        items: [
          { description: 'Air Conditioner', amount: 35000 },
          { description: 'Water Cooler', amount: 12000 },
          { description: 'Inverter Battery', amount: 10000 },
          { description: 'Time Attendance Machine', amount: 7000 },
          { description: 'Fire Extinguisher', amount: 5000 },
          { description: 'Projector', amount: 20000 },
          { description: 'Printer', amount: 9000 },
          { description: 'Router', amount: 4000 },
          { description: 'Speaker System', amount: 6000 },
          { description: 'Heater', amount: 3000 }
        ], 
        total: 35000 + 12000 + 10000 + 7000 + 5000 + 20000 + 9000 + 4000 + 6000 + 3000 
      }
    }
    });
    setCurrentStep(0); // Reset to first section so user can see the filled data
  };

  const convertToExcelData = (data) => {
    const excelData = {};
    
    // General Information -> i3-i8
    excelData['i3'] = data['General Information']['i3'];
    excelData['i4'] = data['General Information']['i4'];
    excelData['i5'] = data['General Information']['i5'];
    excelData['i6'] = data['General Information']['i6'];
    excelData['i7'] = data['General Information']['i7'];
    excelData['i8'] = data['General Information']['i8'];
    
    // Means of Finance -> i10-i13, h14-h16
    excelData['i10'] = data['Means of Finance']['i10'];
    excelData['i11'] = data['Means of Finance']['i11'];
    excelData['i12'] = data['Means of Finance']['i12'];
    excelData['i13'] = data['Means of Finance']['i13'];
    excelData['h14'] = data['Means of Finance']['h14'];
    excelData['h15'] = data['Means of Finance']['h15'];
    excelData['h16'] = data['Means of Finance']['h16'];
    
    // Financial Years -> i18-i21
    excelData['i18'] = data['Financial Years']['i18'];
    excelData['i19'] = data['Financial Years']['i19'];
    excelData['i20'] = data['Financial Years']['i20'];
    excelData['i21'] = data['Financial Years']['i21'];
    
    // Audited - Use the correct ixx mapping for CC5
    excelData['i23'] = data['Audited Financial Statements']['i23'];
    excelData['i24'] = data['Audited Financial Statements']['i24'];
    excelData['i25'] = data['Audited Financial Statements']['i25'];
    excelData['i26'] = data['Audited Financial Statements']['i26'];
    excelData['i27'] = data['Audited Financial Statements']['i27'];
    excelData['i28'] = data['Audited Financial Statements']['i28'];
    excelData['i29'] = data['Audited Financial Statements']['i29'];
    excelData['i30'] = data['Audited Financial Statements']['i30'];
    excelData['i31'] = data['Audited Financial Statements']['i31'];
    excelData['i32'] = data['Audited Financial Statements']['i32'];
    excelData['i33'] = data['Audited Financial Statements']['i33'];
    excelData['i34'] = data['Audited Financial Statements']['i34'];
    excelData['i35'] = data['Audited Financial Statements']['i35'];
    excelData['i37'] = data['Audited Financial Statements']['i37'];
    excelData['i38'] = data['Audited Financial Statements']['i38'];
    excelData['i39'] = data['Audited Financial Statements']['i39'];
    excelData['i40'] = data['Audited Financial Statements']['i40'];
    excelData['i44'] = data['Audited Financial Statements']['i44'];
    excelData['i45'] = data['Audited Financial Statements']['i45'];
    excelData['i46'] = data['Audited Financial Statements']['i46'];
    excelData['i47'] = data['Audited Financial Statements']['i47'];
    
    // Fixed Assets Schedule - Map to d100-e200 range
    const fixedAssetsData = data['Fixed Assets Schedule'];
    let cellIndex = 100;
    
    // Plant and Machinery (d100-d118)
    fixedAssetsData['Plant and Machinery'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Shed and Civil Works (d119-d128)
    fixedAssetsData['Shed and Civil Works'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Land (d129-d131)
    fixedAssetsData['Land'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Electrical Items (d132-d141)
    fixedAssetsData['Electrical Items'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Electronic Items (d142-d151)
    fixedAssetsData['Electronic Items'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Furniture and Fittings (d152-d161)
    fixedAssetsData['Furniture and Fittings'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Vehicles (d162-d171)
    fixedAssetsData['Vehicles'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Other Assets (d172-d180)
    fixedAssetsData['Other Assets'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
    });
    
    // Other Assets (Nil Depreciation) (d181-d200)
    fixedAssetsData['Other Assets (Nil Depreciation)'].items.forEach(item => {
      excelData[`d${cellIndex}`] = item.description;
      excelData[`e${cellIndex}`] = item.amount;
      cellIndex++;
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
    
    const maxItems = {
      'Plant and Machinery': 10,
      'Shed and Civil Works': 10,
      'Land': 3,
      'Electrical Items': 9,
      'Electronic Items': 10,
      'Furniture and Fittings': 10,
      'Vehicles': 10,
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
                  min="0"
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
      { id: 'i3', label: 'Name of Firm', type: 'text', required: true },
      { id: 'i4', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true },
      { id: 'i5', label: 'Proprietor / MP / MD Name', type: 'text', required: true },
      { id: 'i6', label: 'Firm Address', type: 'textarea', required: true },
      { id: 'i7', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true },
      { id: 'i8', label: 'Nature of Business', type: 'text', required: true }
    ],
    finance: [
      { id: 'i10', label: 'Do you have existing working capital limit?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i11', label: 'Are you going for Working capital limit Topup from present limit?', type: 'select', options: ['Yes', 'No'], required: true },
      { id: 'i12', label: 'Working capital Loan requirement (Existing)', type: 'number', min: 0, required: true },
      { id: 'i13', label: 'Working capital Loan requirement (Top up)', type: 'number', min: 0, required: true },
      { id: 'h14', label: 'Working capital loan interest', type: 'number', min: 0, max: 100, step: 0.01, required: true },
      { id: 'h15', label: 'Processing fees (Including GST)', type: 'number', min: 0, step: 0.01, required: true },
      { id: 'h16', label: 'Working capital (% on Turnover)', type: 'number', min: 15, max: 100, step: 0.01, required: true }
    ],
    years: [
      { id: 'i18', label: '1st Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i19', label: '2nd Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i20', label: '3rd Financial year', type: 'select', options: generateFinancialYearOptions(), required: true },
      { id: 'i21', label: '4th Financial year', type: 'select', options: generateFinancialYearOptions(), required: true }
    ],
    audited: [
      { id: 'i23', label: 'Turnover', type: 'number', min: 0, required: true },
      { id: 'i24', label: 'Opening Stock', type: 'number', min: 0, required: true },
      { id: 'i25', label: 'Direct Material & Expenses', type: 'number', min: 0, required: true },
      { id: 'i26', label: 'Closing Stock', type: 'number', min: 0, required: true },
      { id: 'i27', label: 'Non Operating Income', type: 'number', min: 0, required: true },
      { id: 'i28', label: 'Electricity (If not included in Direct Expenses)', type: 'number', min: 0, required: true },
      { id: 'i29', label: 'Depreciation', type: 'number', min: 0, required: true },
      { id: 'i30', label: 'Rent', type: 'number', min: 0, required: true },
      { id: 'i31', label: 'Salaries & Wages', type: 'number', min: 0, required: true },
      { id: 'i32', label: 'Processing fees (Including GST)', type: 'number', min: 0, required: true },
      { id: 'i33', label: 'Interest on CC / OD Loan', type: 'number', min: 0, required: true },
      { id: 'i34', label: 'Interest on Other loans', type: 'number', min: 0, required: true },
      { id: 'i35', label: 'Net Profit Before Tax', type: 'number', required: true },
      { id: 'i37', label: 'Net Capital (Opening capital +Net Profit -Drawings)', type: 'number', min: 0, required: true },
      { id: 'i38', label: 'Term Loans (Secured and Unsecured Loans Total)', type: 'number', min: 0, required: true },
      { id: 'i39', label: 'CC Loan Outstanding', type: 'number', min: 0, required: true },
      { id: 'i40', label: 'Other Current Liabilities', type: 'number', min: 0, required: true },
      { id: 'i44', label: 'Investments', type: 'number', min: 0, required: true },
      { id: 'i45', label: 'Debtors', type: 'number', min: 0, required: true },
      { id: 'i46', label: 'Cash and Cash Equivalents', type: 'number', min: 0, required: true },
      { id: 'i47', label: 'Other Current Assets if any', type: 'number', min: 0, required: true }
    ]
  };

  const currentSection = sections[currentStep];
  const currentFields = fieldsBySection[currentSection.key];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Format CC5 - Credit Assessment Report</h1>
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

export default FRCC5Form;
