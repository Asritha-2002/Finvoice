import React, { useState, useEffect, useCallback } from 'react';

// Generate financial year options
const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start}-${(start + 1).toString().slice(-2)}`);
  }
  // Add partial year options
  options.unshift('Sept to Mar 2025-26');
  options.push('Apr to Sept 2025-26');
  return options;
};

// Form configuration for CC2
const sections = [
  {
    key: 'general',
    title: 'General Information',
    fields: [
      { id: 'i3', label: 'Name of Firm', type: 'text', required: true, note: 'Enter your company/firm name' },
      { id: 'i4', label: 'Status of Concern', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true, note: 'Select business structure' },
      { id: 'i5', label: 'Proprietor / MP / MD Name', type: 'text', required: true, note: 'Enter the name of the owner/managing partner/managing director' },
      { id: 'i6', label: 'Firm Address', type: 'textarea', required: true, note: 'Enter complete business address' },
      { id: 'i7', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true, note: 'Select your primary business sector' },
      { id: 'i8', label: 'Nature of Business', type: 'text', required: true, note: 'Describe your business activity' }
    ]
  },
  {
    key: 'finance',
    title: 'Means of Finance',
    fields: [
      { id: 'i10', label: 'Do you have working capital limit at present?', type: 'select', options: ['Yes', 'No'], required: true, note: 'Select if you currently have an existing working capital loan' },
      { id: 'i11', label: 'Working Capital Loan Requirement (₹)', type: 'number', min: 0, required: true, note: 'Enter loan amount in rupees (e.g., 10000000 for ₹1 crore)' },
      { id: 'h12', label: 'Working Capital Loan Interest (Annual %)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'Enter annual interest rate as percentage (e.g., 12 for 12% per annum)' },
      { id: 'h13', label: 'Processing Fees (% of Loan Amount)', type: 'number', min: 0, max: 100, step: 0.01, required: true, note: 'Enter processing fee as % (e.g., 1 for 1%)' },
      { id: 'h14', label: 'Working Capital (% of Turnover)', type: 'number', min: 15, max: 100, step: 0.01, required: true, note: 'Enter working capital as percentage of turnover (minimum 15%)' }
    ]
  },
  {
    key: 'years',
    title: 'Financial Years',
    fields: [
      { id: 'i16', label: '1st Financial Year (Audited)', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select audited financial year' },
      { id: 'i17', label: '2nd Financial Year (Provisional)', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Partial year possible (e.g., Apr to Sept 2025-26)' },
      { id: 'i18', label: '3rd Financial Year (Estimated)', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select estimated year' },
      { id: 'i19', label: '4th Financial Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select projected year' },
      { id: 'i20', label: '5th Financial Year (Projected)', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select projected year' }
    ]
  },
  {
    key: 'financial-statements',
    title: 'Financial Statements',
    fields: [
      { id: 'i45', label: 'No of Months Completed in Provisional Year', type: 'number', min: 1, max: 12, required: true, note: 'Number of months completed (e.g., 6 for Apr to Sept)' }
    ],
    audited: {
      title: 'Audited Financial Statements',
      subtitle: 'Based on 1st Financial Year (Audited)',
      fields: [
        { id: 'i22', label: 'Turnover (₹)', type: 'number', min: 0, required: true, note: 'Annual turnover from audited statements' },
        { id: 'i23', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true, note: 'Stock at beginning of year' },
        { id: 'i24', label: 'Direct Material & Expenses (₹)', type: 'number', min: 0, required: true, note: 'Cost of materials and direct expenses' },
        { id: 'i25', label: 'Closing Stock (₹)', type: 'number', min: 0, required: true, note: 'Stock at end of year' },
        { id: 'i26', label: 'Non Operating Income (₹)', type: 'number', min: 0, required: true, note: 'Other income (interest, rent received, etc.)' },
        { id: 'i27', label: 'Depreciation (₹)', type: 'number', min: 0, required: true, note: 'Depreciation expense for the year' },
        { id: 'i28', label: 'Electricity (₹)', type: 'number', min: 0, required: true, note: 'Power and electricity charges' },
        { id: 'i29', label: 'Rent (₹)', type: 'number', min: 0, required: true, note: 'Annual rent paid' },
        { id: 'i30', label: 'Salaries & Wages (₹)', type: 'number', min: 0, required: true, note: 'Total employee salaries and wages' },
        { id: 'i31', label: 'Interest on Other Loans (₹)', type: 'number', min: 0, required: true, note: 'Interest on term loans and other borrowings' },
        { id: 'i32', label: 'Net Profit Before Tax (₹)', type: 'number', min: 0, required: true, note: 'Profit before tax as per audited statements' },
        { id: 'i34', label: 'Net Capital (Opening + Profit - Drawings) (₹)', type: 'number', min: 0, required: true, note: 'Net capital at year end' },
        { id: 'i35', label: 'Term Loans (Secured + Unsecured Total) (₹)', type: 'number', min: 0, required: true, note: 'Total outstanding term loans' },
        { id: 'i36', label: 'Current Liabilities (₹)', type: 'number', min: 0, required: true, note: 'Total current liabilities' },
        { id: 'i37', label: 'Net Total Fixed Assets (₹)', type: 'computed', note: 'Auto-generated from Fixed Assets Schedule' },
        { id: 'i40', label: 'Investments (₹)', type: 'number', min: 0, required: true, note: 'Investments held' },
        { id: 'i41', label: 'Debtors (₹)', type: 'number', min: 0, required: true, note: 'Accounts receivable' },
        { id: 'i42', label: 'Cash and Cash Equivalents (₹)', type: 'number', min: 0, required: true, note: 'Cash, bank balances' },
        { id: 'i43', label: 'Other Current Assets (₹)', type: 'number', min: 0, required: true, note: 'Other current assets if any' }
      ]
    },
    provisional: {
      title: 'Provisional Financial Statements',
      subtitle: 'Based on 2nd Financial Year (Provisional)',
      fields: [
        { id: 'i46', label: 'Turnover (₹)', type: 'number', min: 0, required: true, note: 'Turnover for provisional period' },
        { id: 'i47', label: 'Opening Stock (₹)', type: 'number', min: 0, required: true, note: 'Stock at beginning of provisional year' },
        { id: 'i48', label: 'Direct Material & Expenses (₹)', type: 'number', min: 0, required: true, note: 'Cost of materials and direct expenses' },
        { id: 'i49', label: 'Closing Stock (₹)', type: 'number', min: 0, required: true, note: 'Stock at end of provisional period' },
        { id: 'i50', label: 'Non Operating Income (₹)', type: 'number', min: 0, required: true, note: 'Other income for provisional period' },
        { id: 'i51', label: 'Depreciation (₹)', type: 'number', min: 0, required: true, note: 'Depreciation for provisional period' },
        { id: 'i52', label: 'Electricity (₹)', type: 'number', min: 0, required: true, note: 'Electricity charges for provisional period' },
        { id: 'i53', label: 'Rent (₹)', type: 'number', min: 0, required: true, note: 'Rent paid for provisional period' },
        { id: 'i54', label: 'Salaries & Wages (₹)', type: 'number', min: 0, required: true, note: 'Salaries for provisional period' },
        { id: 'i55', label: 'Interest on Other Loans (₹)', type: 'number', min: 0, required: true, note: 'Interest paid on term loans' },
        { id: 'i56', label: 'Net Profit Before Tax (₹)', type: 'number', min: 0, required: true, note: 'Profit before tax for provisional period' },
        { id: 'i58', label: 'Net Capital (Opening + Profit - Drawings) (₹)', type: 'number', min: 0, required: true, note: 'Net capital at provisional period end' },
        { id: 'i59', label: 'Term Loans (Secured + Unsecured Total) (₹)', type: 'number', min: 0, required: true, note: 'Outstanding term loans' },
        { id: 'i60', label: 'Current Liabilities (₹)', type: 'number', min: 0, required: true, note: 'Current liabilities at provisional period end' },
        { id: 'i63', label: 'Net Fixed Assets (₹)', type: 'computed', note: 'Auto-calculated (Gross - Depreciation)' },
        { id: 'i64', label: 'Investments (₹)', type: 'number', min: 0, required: true, note: 'Investments held' },
        { id: 'i65', label: 'Debtors (₹)', type: 'number', min: 0, required: true, note: 'Accounts receivable' },
        { id: 'i66', label: 'Cash and Cash Equivalents (₹)', type: 'number', min: 0, required: true, note: 'Cash and bank balances' },
        { id: 'i67', label: 'Other Current Assets (₹)', type: 'number', min: 0, required: true, note: 'Other current assets if any' }
      ]
    }
  },
  {
    key: 'fixed',
    title: 'Fixed Assets Schedule (as on 31.03.2025)',
    categories: [
      { idPrefix: 'R121C2', title: 'Plant and Machinery', itemCount: 10, startIndex: 121 },
      { idPrefix: 'R131C2', title: 'Service Equipment', itemCount: 10, startIndex: 131 },
      { idPrefix: 'R141C2', title: 'Shed and Civil Works', itemCount: 10, startIndex: 141 },
      { idPrefix: 'R151C2', title: 'Land', itemCount: 3, startIndex: 151 },
      { idPrefix: 'R154C2', title: 'Electrical Items', itemCount: 9, startIndex: 154 },
      { idPrefix: 'R164C2', title: 'Electronic Items', itemCount: 10, startIndex: 164 },
      { idPrefix: 'R173C2', title: 'Furniture and Fittings', itemCount: 10, startIndex: 173 },
      { idPrefix: 'R183C2', title: 'Vehicles', itemCount: 10, startIndex: 183 },
      { idPrefix: 'R193C2', title: 'Live Stock', itemCount: 9, startIndex: 193 },
      { idPrefix: 'R202C2', title: 'Other Assets', itemCount: 10, startIndex: 202 },
      { idPrefix: 'R212C2', title: 'Other Assets (Nil Depreciation)', itemCount: 10, startIndex: 212 }
    ]
  }
];

const FRCC2Form = ({ 
  onSubmit, 
  templateId = 'frcc2',
  initialData = null,
  isEditMode = false,
  reportId = null,
  isProcessing = false,
  onFormDataChange = null,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(initialData || {
    "General Information": {
      "i3": "MEDICAID LABS LLP",
      "i4": "LLP",
      "i5": "N Apuroop",
      "i6": "Autonagar,Vijayawada,Andhrapradesh",
      "i7": "Trading sector",
      "i8": "Trading in Pharmaceutical Products"
    },
    "Means of Finance": {
      "i10": "No",
      "i11": 10000000,
      "h12": 12,
      "h13": 1,
      "h14": 15
    },
    "Financial Years": {
      "i16": "2024-25",
      "i17": "Apr to Sept 2025-26",
      "i18": "2025-26",
      "i19": "2026-27",
      "i20": "2027-28"
    },
    "Audited Financial Statements": {
      "i22": 13401963,
      "i23": 1741104,
      "i24": 10759250,
      "i25": 2819045,
      "i26": 11538,
      "i27": 57223,
      "i28": 81702,
      "i29": 360000,
      "i30": 1559287,
      "i31": 480000,
      "i32": 931143,
      "i34": 2702036,
      "i35": 6208574,
      "i36": 1027338,
      "i37": 549482,
      "i40": 2462641,
      "i41": 2796594,
      "i42": 445186,
      "i43": 865000
    },
    "Provisional Financial Statements": {
      "i45": 6,
      "i46": 32552917,
      "i47": 2819045,
      "i48": 23991407,
      "i49": 3508907,
      "i50": 5000,
      "i51": 27474,
      "i52": 165748,
      "i53": 90000,
      "i54": 2889103,
      "i55": 787102,
      "i56": 1987269,
      "i58": 3353072,
      "i59": 9909404,
      "i60": 2479361,
      "i63": 522008,
      "i64": 2384104,
      "i65": 7408777,
      "i66": 1173041,
      "i67": 745000
    },
    "Fixed Assets Schedule": {
      "Plant and Machinery": { items: [], total: 0 },
      "Service Equipment": { items: [], total: 0 },
      "Shed and Civil Works": { items: [], total: 0 },
      "Land": { items: [], total: 0 },
      "Electrical Items": { items: [], total: 0 },
      "Electronic Items": { items: [], total: 0 },
      "Furniture and Fittings": {
        items: [{ description: "Furniture", amount: 549482 }],
        total: 549482
      },
      "Vehicles": { items: [], total: 0 },
      "Live Stock": { items: [], total: 0 },
      "Other Assets": { items: [], total: 0 },
      "Other Assets (Nil Depreciation)": { items: [], total: 0 }
    }
  });
  
  const [showResult, setShowResult] = useState(false);
  const [finalJson, setFinalJson] = useState(null);
  const [activeAssetTab, setActiveAssetTab] = useState(0);

  // Initialize form with initialData if provided
  useEffect(() => {
    if (initialData && isEditMode) {
      console.log('📝 [FRCC2Form] Loading initial data for edit mode:', initialData);
      setFormData(initialData);
    }
  }, [initialData, isEditMode]);

  // Save raw form data whenever it changes
  useEffect(() => {
    if (onFormDataChange) {
      onFormDataChange(formData);
    }
  }, [formData, onFormDataChange]);

  // Update field value
  const updateField = useCallback((sectionTitle, fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [sectionTitle]: {
        ...prev[sectionTitle],
        [fieldId]: value
      }
    }));
  }, []);

  // Handle fixed asset items
  const updateFixedAssetCategory = useCallback((categoryName, items) => {
    const total = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    setFormData(prev => ({
      ...prev,
      "Fixed Assets Schedule": {
        ...prev["Fixed Assets Schedule"],
        [categoryName]: { items, total }
      }
    }));
  }, []);

  const addFixedAssetItem = useCallback((categoryName) => {
    setFormData(prev => {
      const currentItems = prev["Fixed Assets Schedule"][categoryName]?.items || [];
      const newItems = [...currentItems, { description: '', amount: 0 }];
      const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
      return {
        ...prev,
        "Fixed Assets Schedule": {
          ...prev["Fixed Assets Schedule"],
          [categoryName]: { items: newItems, total }
        }
      };
    });
  }, []);

  const removeFixedAssetItem = useCallback((categoryName, index) => {
    setFormData(prev => {
      const currentItems = prev["Fixed Assets Schedule"][categoryName]?.items || [];
      const newItems = currentItems.filter((_, i) => i !== index);
      const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
      return {
        ...prev,
        "Fixed Assets Schedule": {
          ...prev["Fixed Assets Schedule"],
          [categoryName]: { items: newItems, total }
        }
      };
    });
  }, []);

  const updateFixedAssetItem = useCallback((categoryName, index, field, value) => {
    setFormData(prev => {
      const currentItems = [...(prev["Fixed Assets Schedule"][categoryName]?.items || [])];
      currentItems[index] = { ...currentItems[index], [field]: value };
      const total = currentItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
      return {
        ...prev,
        "Fixed Assets Schedule": {
          ...prev["Fixed Assets Schedule"],
          [categoryName]: { items: currentItems, total }
        }
      };
    });
  }, []);

  // Fill test data function with realistic values that won't generate negatives
  const fillTestData = useCallback(() => {
    setFormData({
      "General Information": {
        "i3": "MEDICAID LABS LLP",
        "i4": "LLP",
        "i5": "N Apuroop",
        "i6": "Autonagar, Vijayawada, Andhra Pradesh - 520001",
        "i7": "Trading sector",
        "i8": "Trading in Pharmaceutical Products"
      },
      "Means of Finance": {
        "i10": "No",
        "i11": 10000000,    // 1 Crore WC loan
        "h12": 12,          // 12% interest
        "h13": 1,           // 1% processing fee
        "h14": 15           // 15% WC on turnover
      },
      "Financial Years": {
        "i16": "2024-25",   // Audited
        "i17": "Apr to Sept 2025-26",  // Provisional (6 months)
        "i18": "2025-26",   // Estimated
        "i19": "2026-27",   // Projected
        "i20": "2027-28"    // Projected
      },
      "Audited Financial Statements": {
        "i22": 67000000,    // Turnover (6.7 crore - based on WC of 1Cr * 6.67)
        "i23": 12000000,    // Opening Stock
        "i24": 43000000,    // Direct Material (64% of turnover for 36% GP)
        "i25": 13000000,    // Closing Stock (130% of WC as per assumption)
        "i26": 50000,       // Non Operating Income
        "i27": 150000,      // Depreciation
        "i28": 300000,      // Electricity
        "i29": 600000,      // Rent (50000*12)
        "i30": 3000000,     // Salaries
        "i31": 800000,      // Interest on Other loans
        "i32": 5800000,     // Net Profit (Higher for positive cash flow)
        "i34": 8000000,     // Net Capital
        "i35": 10000000,    // Term Loans
        "i36": 5000000,     // Current Liabilities
        "i37": 2000000,     // Net Fixed Assets
        "i40": 1000000,     // Investments
        "i41": 5500000,     // Debtors (8% of sales as per assumption)
        "i42": 500000,      // Cash & Equivalents
        "i43": 2000000      // Other Current Assets
      },
      "Provisional Financial Statements": {
        "i45": 6,           // 6 months completed
        "i46": 35000000,    // Turnover (6 months, growing)
        "i47": 13000000,    // Opening Stock
        "i48": 22000000,    // Direct Material (for similar GP)
        "i49": 13500000,    // Closing Stock
        "i50": 25000,       // Non Operating Income
        "i51": 75000,       // Depreciation (6 months)
        "i52": 150000,      // Electricity
        "i53": 300000,      // Rent (6 months)
        "i54": 1500000,     // Salaries
        "i55": 400000,      // Interest
        "i56": 3000000,     // Net Profit
        "i58": 10000000,    // Net Capital
        "i59": 9500000,     // Term Loans (reduced)
        "i60": 5500000,     // Current Liabilities
        "i63": 2075000,     // Net Fixed Assets
        "i64": 1000000,     // Investments
        "i65": 2900000,     // Debtors
        "i66": 1750000,     // Cash & Equivalents
        "i67": 2500000      // Other Current Assets
      },
      "Fixed Assets Schedule": {
        "Plant and Machinery": {
          items: [
            { description: "Packaging Machine", amount: 800000 },
            { description: "Conveyor System", amount: 300000 }
          ],
          total: 1100000
        },
        "Service Equipment": {
          items: [
            { description: "Air Conditioners", amount: 200000 }
          ],
          total: 200000
        },
        "Shed and Civil Works": {
          items: [
            { description: "Warehouse Building", amount: 500000 }
          ],
          total: 500000
        },
        "Land": {
          items: [],
          total: 0
        },
        "Electrical Items": {
          items: [],
          total: 0
        },
        "Electronic Items": {
          items: [],
          total: 0
        },
        "Furniture and Fittings": {
          items: [
            { description: "Office Furniture", amount: 350000 }
          ],
          total: 350000
        },
        "Vehicles": {
          items: [],
          total: 0
        },
        "Live Stock": {
          items: [],
          total: 0
        },
        "Other Assets": {
          items: [],
          total: 0
        },
        "Other Assets (Nil Depreciation)": {
          items: [],
          total: 0
        }
      }
    });
  }, []);

  // Handle form submission
  const handleSubmit = useCallback(() => {
    if (onSubmit) {
      // Convert form data to Excel-compatible format
      const excelData = convertToExcelData(formData);
      onSubmit({
        formData: { excelData, formData },
        templateId: templateId || 'frcc2',
        reportId
      });
    }
  }, [formData, onSubmit, templateId, reportId]);

  // Convert form data to Excel cell format
  const convertToExcelData = (data) => {
    const excelData = {};
    
    // General Information -> I3-I8
    excelData['i3'] = data['General Information']['i3'];
    excelData['i4'] = data['General Information']['i4'];
    excelData['i5'] = data['General Information']['i5'];
    excelData['i6'] = data['General Information']['i6'];
    excelData['i7'] = data['General Information']['i7'];
    excelData['i8'] = data['General Information']['i8'];
    
    // Means of Finance -> H10-H14 (input cells, not I cells which have formulas)
    excelData['i10'] = data['Means of Finance']['i10'];
    excelData['i11'] = data['Means of Finance']['i11'];
    excelData['h12'] = data['Means of Finance']['h12']; // Write to H12, not I12
    excelData['h13'] = data['Means of Finance']['h13']; // Write to H13, not I13
    excelData['h14'] = data['Means of Finance']['h14']; // Write to H14, not I14
    
    // Financial Years -> I16-I20
    excelData['i16'] = data['Financial Years']['i16'];
    excelData['i17'] = data['Financial Years']['i17'];
    excelData['i18'] = data['Financial Years']['i18'];
    excelData['i19'] = data['Financial Years']['i19'];
    excelData['i20'] = data['Financial Years']['i20'];
    
    // Audited Financial Statements -> i22-i43 (all input now)
    excelData['i22'] = data['Audited Financial Statements']['i22'];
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
    excelData['i34'] = data['Audited Financial Statements']['i34'];
    excelData['i35'] = data['Audited Financial Statements']['i35'];
    excelData['i36'] = data['Audited Financial Statements']['i36'];
    excelData['i37'] = data['Audited Financial Statements']['i37'];
    excelData['i40'] = data['Audited Financial Statements']['i40'];
    excelData['i41'] = data['Audited Financial Statements']['i41'];
    excelData['i42'] = data['Audited Financial Statements']['i42'];
    excelData['i43'] = data['Audited Financial Statements']['i43'];
    
    // Provisional Financial Statements -> i45-i67
    excelData['i45'] = data['Provisional Financial Statements']['i45'];
    excelData['i46'] = data['Provisional Financial Statements']['i46'];
    excelData['i47'] = data['Provisional Financial Statements']['i47'];
    excelData['i48'] = data['Provisional Financial Statements']['i48'];
    excelData['i49'] = data['Provisional Financial Statements']['i49'];
    excelData['i50'] = data['Provisional Financial Statements']['i50'];
    excelData['i51'] = data['Provisional Financial Statements']['i51'];
    excelData['i52'] = data['Provisional Financial Statements']['i52'];
    excelData['i53'] = data['Provisional Financial Statements']['i53'];
    excelData['i54'] = data['Provisional Financial Statements']['i54'];
    excelData['i55'] = data['Provisional Financial Statements']['i55'];
    excelData['i56'] = data['Provisional Financial Statements']['i56'];
    excelData['i58'] = data['Provisional Financial Statements']['i58'];
    excelData['i59'] = data['Provisional Financial Statements']['i59'];
    excelData['i60'] = data['Provisional Financial Statements']['i60'];
    excelData['i63'] = data['Provisional Financial Statements']['i63'];
    excelData['i64'] = data['Provisional Financial Statements']['i64'];
    excelData['i65'] = data['Provisional Financial Statements']['i65'];
    excelData['i66'] = data['Provisional Financial Statements']['i66'];
    excelData['i67'] = data['Provisional Financial Statements']['i67'];
    
    // Fixed Assets Schedule -> Map to specific cell ranges
    const fixedAssetsMapping = {
      "Plant and Machinery": { headerRow: 121, dataStartRow: 121, maxItems: 10 },
      "Service Equipment": { headerRow: 131, dataStartRow: 131, maxItems: 10 },
      "Shed and Civil Works": { headerRow: 141, dataStartRow: 141, maxItems: 10 },
      "Land": { headerRow: 151, dataStartRow: 151, maxItems: 3 },
      "Electrical Items": { headerRow: 154, dataStartRow: 154, maxItems: 9 },
      "Electronic Items": { headerRow: 164, dataStartRow: 164, maxItems: 9 },
      "Furniture and Fittings": { headerRow: 173, dataStartRow: 173, maxItems: 10 },
      "Vehicles": { headerRow: 183, dataStartRow: 183, maxItems: 10 },
      "Live Stock": { headerRow: 193, dataStartRow: 193, maxItems: 9 },
      "Other Assets": { headerRow: 202, dataStartRow: 202, maxItems: 10 },
      "Other Assets (Nil Depreciation)": { headerRow: 212, dataStartRow: 212, maxItems: 10 }
    };

    if (data['Fixed Assets Schedule']) {
      Object.entries(data['Fixed Assets Schedule']).forEach(([categoryName, categoryData]) => {
        const mapping = fixedAssetsMapping[categoryName];
        if (mapping && categoryData.items && Array.isArray(categoryData.items)) {
          // Add category header
          excelData[`b${mapping.headerRow}`] = categoryName;
          
          // Add items (limited to maxItems)
          categoryData.items.slice(0, mapping.maxItems).forEach((item, index) => {
            const row = mapping.dataStartRow + index;
            if (item.description) {
              excelData[`d${row}`] = item.description;
            }
            if (item.amount !== undefined && item.amount !== null) {
              excelData[`e${row}`] = parseFloat(item.amount) || 0;
            }
          });
        }
      });
    }
    
    return excelData;
  };

  // Navigation
  const nextStep = () => {
    if (currentStep < sections.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Render field based on type
  const renderField = (field, sectionTitle) => {
    const value = formData[sectionTitle]?.[field.id] || '';
    
    if (field.type === 'computed') {
      return (
        <div key={field.id} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {field.label}
          </label>
          <input
            type="text"
            value={value || 'Auto-calculated'}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-600"
          />
          {field.note && (
            <p className="text-xs text-gray-500 mt-1">💡 {field.note}</p>
          )}
        </div>
      );
    }
    
    if (field.type === 'select') {
      return (
        <div key={field.id} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <select
            value={value}
            onChange={(e) => updateField(sectionTitle, field.id, e.target.value)}
            required={field.required}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select...</option>
            {field.options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          {field.note && (
            <p className="text-xs text-gray-500 mt-1">💡 {field.note}</p>
          )}
        </div>
      );
    }
    
    if (field.type === 'textarea') {
      return (
        <div key={field.id} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <textarea
            value={value}
            onChange={(e) => updateField(sectionTitle, field.id, e.target.value)}
            required={field.required}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {field.note && (
            <p className="text-xs text-gray-500 mt-1">💡 {field.note}</p>
          )}
        </div>
      );
    }
    
    // Default: number or text input
    return (
      <div key={field.id} className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        <input
          type={field.type || 'text'}
          value={value}
          onChange={(e) => updateField(sectionTitle, field.id, field.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
          required={field.required}
          min={field.min}
          max={field.max}
          step={field.step}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
        {field.note && (
          <p className="text-xs text-gray-500 mt-1">💡 {field.note}</p>
        )}
      </div>
    );
  };

  // Render fixed assets section
  const renderFixedAssetsSection = (section) => {
    const categories = section.categories || [];
    const currentCategory = categories[activeAssetTab];
    
    if (!currentCategory) return null;
    
    const categoryData = formData["Fixed Assets Schedule"][currentCategory.title] || { items: [], total: 0 };
    
    return (
      <div>
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-4 border-b">
          {categories.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setActiveAssetTab(idx)}
              className={`px-4 py-2 text-sm font-medium border-b-2 ${
                activeAssetTab === idx
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {cat.title}
            </button>
          ))}
        </div>
        
        {/* Items */}
        <div className="space-y-3">
          {categoryData.items.map((item, idx) => (
            <div key={idx} className="flex gap-3 items-start">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description || ''}
                  onChange={(e) => updateFixedAssetItem(currentCategory.title, idx, 'description', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="w-48">
                <input
                  type="number"
                  placeholder="Amount (₹)"
                  value={item.amount || 0}
                  onChange={(e) => updateFixedAssetItem(currentCategory.title, idx, 'amount', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  min="0"
                />
              </div>
              <button
                type="button"
                onClick={() => removeFixedAssetItem(currentCategory.title, idx)}
                className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          
          <button
            type="button"
            onClick={() => addFixedAssetItem(currentCategory.title)}
            className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
          >
            + Add Item
          </button>
          
          {/* Total */}
          <div className="mt-4 p-3 bg-gray-100 rounded-md">
            <p className="text-lg font-semibold">
              Total {currentCategory.title}: ₹{categoryData.total.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    );
  };

  const currentSection = sections[currentStep];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Format CC2 - Credit Card Application Form
      </h1>
      
      {/* Fill Test Data Button */}
      <div className="text-center mb-6">
        <button 
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm" 
          onClick={fillTestData}
          type="button"
        >
          🧪 Fill Test Data
        </button>
      </div>
      
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {sections.map((section, idx) => (
            <div
              key={idx}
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
        <h2 className="text-2xl font-semibold mb-2 text-gray-700">
          {currentSection.title}
        </h2>
        {currentSection.subtitle && (
          <p className="text-sm text-gray-600 mb-4">{currentSection.subtitle}</p>
        )}
        
        {currentSection.key === 'financial-statements' ? (
          <>
            <div className="mb-6">
              {currentSection.fields.map(field => renderField(field, currentSection.title))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-700">{currentSection.audited.title}</h3>
                {currentSection.audited.subtitle && (
                  <p className="text-sm text-gray-600 mb-4">{currentSection.audited.subtitle}</p>
                )}
                <div className="space-y-4">
                  {currentSection.audited.fields.map(field => renderField(field, currentSection.audited.title))}
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-4 text-gray-700">{currentSection.provisional.title}</h3>
                {currentSection.provisional.subtitle && (
                  <p className="text-sm text-gray-600 mb-4">{currentSection.provisional.subtitle}</p>
                )}
                <div className="space-y-4">
                  {currentSection.provisional.fields.map(field => renderField(field, currentSection.provisional.title))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentSection.key === 'fixed' ? (
              <div className="col-span-2">
                {renderFixedAssetsSection(currentSection)}
              </div>
            ) : (
              currentSection.fields?.map(field => renderField(field, currentSection.title))
            )}
          </div>
        )}
      </div>
      
      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8">
        <button
          type="button"
          onClick={previousStep}
          disabled={currentStep === 0}
          className={`px-6 py-2 rounded-md ${
            currentStep === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gray-500 text-white hover:bg-gray-600'
          }`}
        >
          Previous
        </button>
        
        {currentStep === sections.length - 1 ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isProcessing}
            className={`px-6 py-2 rounded-md ${
              isProcessing
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {isProcessing ? 'Submitting...' : 'Submit Form'}
          </button>
        ) : (
          <button
            type="button"
            onClick={nextStep}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Next
          </button>
        )}
      </div>
      
      {/* Step Indicator */}
      <div className="text-center mt-4 text-sm text-gray-600">
        Step {currentStep + 1} of {sections.length}
      </div>
    </div>
  );
};

export default FRCC2Form;
