import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  DocumentTextIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  ChartBarIcon,
  BuildingOfficeIcon,
  CreditCardIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CheckCircleIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start}-${(start + 1).toString().slice(-2)}`);
  }
  options.unshift('Sept to Mar 2025-26');
  options.push('Apr to Sept 2025-26');
  return options;
};

const ASSET_SECTIONS = {
  'Plant and Machinery': { start: 134, end: 143, loanCell: 'k28' },
  'Service Equipment': { start: 144, end: 153, loanCell: 'k29' },
  'Shed Construction and Civil works': { start: 154, end: 163, loanCell: 'k30' },
  'Land': { start: 164, end: 166, loanCell: 'k31' },
  'Electrical Items & fittings': { start: 167, end: 176, loanCell: 'k32' },
  'Electronic Items': { start: 177, end: 186, loanCell: 'k33' },
  'Furniture and Fittings': { start: 187, end: 196, loanCell: 'k34' },
  'Vehicles': { start: 197, end: 205, loanCell: 'k35' },
  'Live stock': { start: 206, end: 215, loanCell: 'k36' },
  'Other Assets': { start: 216, end: 225, loanCell: 'k37' },
  'Other Assets (Nil Depreciation)': { start: 226, end: 234, loanCell: 'k38' },
  'Non Current Assets (Deposits , Advances etc)': { start: 235, end: 243, loanCell: 'k39' }
};

const INDIRECT_EXPENSES_DATA = {
  "Administrative & Office Expenses": [
    { label: "Office rent", d: "d249", e: "e249" },
    { label: "Electricity and water charges", d: "d250", e: "e250" },
    { label: "Telephone, mobile & internet expenses", d: "d251", e: "e251" },
    { label: "Postage and courier charges", d: "d252", e: "e252" },
    { label: "Printing and stationery", d: "d253", e: "e253" },
    { label: "Office maintenance & repairs", d: "d254", e: "e254" },
    { label: "Petrol, Diesel and Gas Charges", d: "d255", e: "e255" },
    { label: "Computer maintenance & AMC", d: "d256", e: "e256" },
    { label: "Legal and professional fees", d: "d257", e: "e257" },
    { label: "Audit fees", d: "d258", e: "e258" },
    { label: "Consultancy charges", d: "d259", e: "e259" },
    { label: "License and registration fees", d: "d260", e: "e260" },
    { label: "Bank charges", d: "d261", e: "e261" },
    { label: "Software subscription fees", d: "d262", e: "e262" },
    { label: "Security expenses", d: "d263", e: "e263" },
    { label: "Office cleaning expenses", d: "d264", e: "e264" },
    { label: "Staff welfare expenses", d: "d265", e: "e265" },
    { label: "Conveyance expenses", d: "d266", e: "e266" },
    { label: "Travelling expenses (non-production staff)", d: "d267", e: "e267" },
    { label: "Meeting & conference expenses", d: "d268", e: "e268" },
    { label: "Other Administrative & Office Expenses", d: "d269", e: "e269" }
  ],
  "Employee Related Expenses": [
    { label: "Salaries and wages (office & admin staff)", d: "d270", e: "e270" },
    { label: "Provident fund and ESI contribution", d: "d271", e: "e271" },
    { label: "Gratuity and pension", d: "d272", e: "e272" },
    { label: "Staff training and development", d: "d273", e: "e273" },
    { label: "Recruitment expenses", d: "d274", e: "e274" },
    { label: "Employee insurance", d: "d275", e: "e275" },
    { label: "Refreshments & canteen expenses (office staff)", d: "d276", e: "e276" },
    { label: "Other Employee related expenses", d: "d277", e: "e277" }
  ],
  "Selling and Distribution Expenses": [
    { label: "Advertising & publicity", d: "d278", e: "e278" },
    { label: "Sales promotion expenses", d: "d279", e: "e279" },
    { label: "Trade show / exhibition expenses", d: "d280", e: "e280" },
    { label: "Dealer commission", d: "d281", e: "e281" },
    { label: "Freight inward", d: "d282", e: "e282" },
    { label: "Freight and forwarding (outward)", d: "d283", e: "e283" },
    { label: "Packing and delivery expenses", d: "d284", e: "e284" },
    { label: "Customer discounts / rebates", d: "d285", e: "e285" },
    { label: "Warranty & after-sales service expenses", d: "d286", e: "e286" },
    { label: "Bad debts written off", d: "d287", e: "e287" },
    { label: "Business entertainment expenses", d: "d288", e: "e288" },
    { label: "Other Selling and Distribution Expenses", d: "d289", e: "e289" }
  ],
  "General Overheads": [
    { label: "Insurance (office, employee, general liability)", d: "d290", e: "e290" },
    { label: "Repairs & maintenance (non-production)", d: "d291", e: "e291" },
    { label: "Subscription & membership fees", d: "d292", e: "e292" },
    { label: "Vehicle running expenses (admin vehicles)", d: "d293", e: "e293" },
    { label: "Fuel & maintenance for delivery vehicles", d: "d294", e: "e294" },
    { label: "Rent, rates, and taxes (non-factory premises)", d: "d295", e: "e295" },
    { label: "AMC (Annual Maintenance Contracts)", d: "d296", e: "e296" },
    { label: "Other General Overhead expenses", d: "d297", e: "e297" }
  ],
  "Miscellaneous Expenses": [
    { label: "Donation & charity (if not CSR)", d: "d298", e: "e298" },
    { label: "CSR expenses", d: "d299", e: "e299" },
    { label: "Loss on sale of fixed assets", d: "d300", e: "e300" },
    { label: "Provision for doubtful debts", d: "d301", e: "e301" },
    { label: "Entertainment & hospitality", d: "d302", e: "e302" },
    { label: "Gifts and samples", d: "d303", e: "e303" },
    { label: "Internet domain renewal & web hosting", d: "d304", e: "e304" },
    { label: "Miscellaneous expenses", d: "d305", e: "e305" }
  ]
};

const DEFAULT_INITIAL_DATA = {};

const FRTermLoanCCForm = ({
  onSubmit,
  initialData = DEFAULT_INITIAL_DATA,
  isEditMode = false,
  reportId = null,
  isProcessing = false,
  onFormDataChange = null
}) => {
  const defaultFormData = useMemo(() => ({
    'General Information': {
        'i7': '', 'i8': '', 'i9': '', 'i10': '', 'i11': '', 'i12': '', 'i13': '', 
        'i14': '', 'i15': '', 'i16': '', 'i17': '', 'i18': '', 'i19': '', 'i20': '', 
        'i21': '', 'i22': '', 'i23': ''
    },
    'Expected Employment Generation': {
        'i24': '', 'j24': '', // Skilled
        'i25': '', 'j25': '', // Semi Skilled
        'i26': '', 'j26': ''  // Unskilled
    },
    'Means of Finance details': {
        'h45': '', 'i46': '', 'i47': '', 'i48': '', 'i49': '', 
        'h50': '', 'h52': '', 'h53': '',
        'i58': '', 'i59': '', 'i60': '', 'i61': '', 'i62': '', 'i63': ''
    },
    'Indirect Expenses Increment': {
        'h71': '', 'h72': '', 'h73': '', 'h74': '', 'h75': '', 'i76': ''
    },
    'Financial Years': {
        'i78': '', 'i79': '', 'i80': '', 'i81': '', 'i82': '', 'i83': '', 'i84': '', 'i85': ''
    },
    'Cost of Project details': {
        'i40': ''
    },
    'Schedule for Indirect Expenses': {} // Will be populated with d/e keys
  }), []);

  const [formData, setFormData] = useState(() => {
    const initialIndirect = {};
    Object.values(INDIRECT_EXPENSES_DATA).flat().forEach(item => {
      initialIndirect[item.d] = item.label;
      initialIndirect[item.e] = 0;
    });

    const mergedData = {
      ...defaultFormData,
      'Schedule for Indirect Expenses': initialIndirect,
      ...initialData
    };
    
    if (initialData && initialData['Schedule for Indirect Expenses']) {
        mergedData['Schedule for Indirect Expenses'] = {
            ...initialIndirect,
            ...initialData['Schedule for Indirect Expenses']
        };
    }
    return mergedData;
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [assetActiveTab, setAssetActiveTab] = useState(0);
  const [indirectActiveTab, setIndirectActiveTab] = useState(0);
  
  // Loan percentage state for each asset category (maps to K28-K39)
  const [loanPercentages, setLoanPercentages] = useState(() => {
    if (initialData && initialData['Asset Loan Percentages']) {
      return initialData['Asset Loan Percentages'];
    }
    const initialPercentages = {};
    Object.keys(ASSET_SECTIONS).forEach(key => {
      initialPercentages[key] = 0; // Default to 0%
    });
    return initialPercentages;
  });
  
  const [assetItems, setAssetItems] = useState(() => {
    if (initialData && initialData['Fixed Assets Schedule']) {
      return initialData['Fixed Assets Schedule'];
    }
    const initialAssets = {};
    Object.keys(ASSET_SECTIONS).forEach(key => {
      const section = ASSET_SECTIONS[key];
      initialAssets[key] = {};
      for (let row = section.start; row <= section.end; row++) {
        initialAssets[key][row] = { description: '', amount: '' };
      }
    });
    return initialAssets;
  });

  // Update state if initialData changes (e.g. loaded from API)
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
        if (initialData['Fixed Assets Schedule']) {
            // Convert old format to new format
            const convertedAssets = {};
            Object.keys(ASSET_SECTIONS).forEach(key => {
              const section = ASSET_SECTIONS[key];
              convertedAssets[key] = {};
              for (let row = section.start; row <= section.end; row++) {
                convertedAssets[key][row] = { description: '', amount: '' };
              }
            });
            // If old format, populate
            if (initialData['Fixed Assets Schedule'] && typeof initialData['Fixed Assets Schedule'] === 'object') {
              Object.keys(initialData['Fixed Assets Schedule']).forEach(category => {
                if (initialData['Fixed Assets Schedule'][category].items) {
                  // Old format
                  initialData['Fixed Assets Schedule'][category].items.forEach((item, index) => {
                    const section = ASSET_SECTIONS[category];
                    if (section && section.start + index <= section.end) {
                      const row = section.start + index;
                      convertedAssets[category][row] = item;
                    }
                  });
                } else {
                  // New format
                  convertedAssets[category] = { ...convertedAssets[category], ...initialData['Fixed Assets Schedule'][category] };
                }
              });
            }
            setAssetItems(convertedAssets);
        }
        
        setFormData(prev => {
            const newData = { ...prev, ...initialData };
             if (initialData['Schedule for Indirect Expenses']) {
                newData['Schedule for Indirect Expenses'] = initialData['Schedule for Indirect Expenses'];
            }
            return newData;
        });

        // Load loan percentages if available
        if (initialData['Asset Loan Percentages']) {
            setLoanPercentages(initialData['Asset Loan Percentages']);
        }
    }
  }, [initialData]);

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
    if (onFormDataChange) {
      onFormDataChange({ ...formData, [section]: { ...formData[section], [field]: value } });
    }
  };

  // Handle loan percentage change for a category
  const handleLoanPercentageChange = (category, value) => {
    // Allow empty string for clearing
    if (value === '' || value === null || value === undefined) {
      setLoanPercentages(prev => ({
        ...prev,
        [category]: ''
      }));
      return;
    }
    // Only allow valid numbers
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setLoanPercentages(prev => ({
        ...prev,
        [category]: Math.min(100, Math.max(0, numValue))
      }));
    }
  };

  // Handle loan amount change and convert to percentage
  const handleLoanAmountChange = (category, amount, total) => {
    // Allow empty string for clearing
    if (amount === '' || amount === null || amount === undefined) {
      setLoanPercentages(prev => ({
        ...prev,
        [category]: ''
      }));
      return;
    }
    if (total > 0) {
      const numAmount = parseFloat(amount);
      if (!isNaN(numAmount)) {
        const percentage = (numAmount / total) * 100;
        setLoanPercentages(prev => ({
          ...prev,
          [category]: Math.min(100, Math.max(0, percentage))
        }));
      }
    }
  };

  // Calculate loan amount from percentage
  const calculateLoanAmount = (category, total) => {
    const percentage = loanPercentages[category] || 0;
    return (total * percentage) / 100;
  };

  const handleIndirectExpenseChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      'Schedule for Indirect Expenses': {
        ...prev['Schedule for Indirect Expenses'],
        [field]: value
      }
    }));
  };

  const addAssetItem = (category) => {
    const section = ASSET_SECTIONS[category];
    const categoryItems = assetItems[category] || {};
    const maxItems = section.end - section.start + 1;
    const currentFilled = Object.values(categoryItems).filter(item => item.description || item.amount).length;
    
    if (currentFilled >= maxItems) {
      alert(`Maximum ${maxItems} items allowed for ${category}`);
      return;
    }

    // Find the first empty row
    for (let row = section.start; row <= section.end; row++) {
      if (!categoryItems[row] || (!categoryItems[row].description && !categoryItems[row].amount)) {
        setAssetItems(prev => ({
          ...prev,
          [category]: {
            ...prev[category],
            [row]: { description: '', amount: '' }
          }
        }));
        break;
      }
    }
  };

  const removeAssetItem = (category, row) => {
    setAssetItems(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [row]: { description: '', amount: '' }
      }
    }));
  };

  const updateAssetItem = (category, row, field, value) => {
    setAssetItems(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [row]: {
          ...prev[category][row],
          [field]: value
        }
      }
    }));
  };

  const handleSubmit = () => {
    // Convert assetItems to old format for backend compatibility
    const convertedAssets = {};
    Object.keys(assetItems).forEach(category => {
      const categoryItems = assetItems[category];
      const itemsArray = Object.keys(categoryItems)
        .sort((a, b) => a - b)
        .map(row => categoryItems[row])
        .filter(item => item.description || item.amount);
      convertedAssets[category] = { items: itemsArray };
    });
    
    // Build loan percentages mapping for Excel cells K28-K39
    const loanPercentageCells = {};
    Object.keys(ASSET_SECTIONS).forEach(category => {
      const section = ASSET_SECTIONS[category];
      const percentage = loanPercentages[category] || 0;
      // Map to Excel cell (e.g., k28, k29, etc.)
      loanPercentageCells[section.loanCell] = percentage;
    });
    
    // Combine all data
    const payload = {
      ...formData,
      'Fixed Assets Schedule': convertedAssets,
      'Asset Loan Percentages': loanPercentages,
      'Loan Percentage Cells': loanPercentageCells
    };
    
    onSubmit(payload);
  };

  const renderInput = (section, field, label, type = 'text', options = null) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {options ? (
        <select
          value={formData[section]?.[field] || ''}
          onChange={(e) => handleInputChange(section, field, e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
        >
          <option value="">Select {label}</option>
          {options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={formData[section]?.[field] || ''}
          onChange={(e) => handleInputChange(section, field, e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
        />
      )}
    </div>
  );

  const renderIndirectExpenseInput = (item) => (
    <div key={item.d} className="grid grid-cols-12 gap-4 mb-2 items-center">
      <div className="col-span-8">
        <label className="block text-sm text-gray-700">{item.label}</label>
      </div>
      <div className="col-span-4">
        <input
          type="number"
          value={formData['Schedule for Indirect Expenses']?.[item.e] || ''}
          onChange={(e) => handleIndirectExpenseChange(item.e, e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md"
          placeholder="Amount"
        />
      </div>
    </div>
  );

  const sections = [
    { key: 'general', title: 'General Information', icon: BuildingOfficeIcon },
    { key: 'employment', title: 'Expected Employment Generation', icon: DocumentTextIcon },
    { key: 'term', title: 'Means of Finance details', icon: CurrencyDollarIcon },
    { key: 'indirect', title: 'Indirect Expenses Increment', icon: ChartBarIcon },
    { key: 'years', title: 'Financial Years', icon: CalendarIcon },
    { key: 'cost', title: 'Cost of Project details', icon: CurrencyDollarIcon },
    { key: 'assets', title: 'Schedule for Assets', icon: BuildingOfficeIcon },
    { key: 'expenses', title: 'Schedule for Indirect Expenses', icon: ChartBarIcon }
  ];

  const handleNext = () => {
    if (currentStep < sections.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleFillTestData = () => {
    const testData = {
      'General Information': {
        'i7': 'Sole Proprietorship', 'i8': 'John Doe', 'i9': '9876543210', 'i10': '123456789012', 'i11': 'ABCDE1234F', 'i12': '35', 'i13': 'Male',
        'i14': 'Manufacturing sector', 'i15': 'Textile Manufacturing', 'i16': '123 Industrial Area, City', 'i17': 'Doe Textiles', 'i18': 'ABCDE1234F', 'i19': 'Graduate', 'i20': 'PMEGP',
        'i21': 'OC', 'i22': 'Urban', 'i23': ''
      },
      'Expected Employment Generation': {
        'i24': '5', 'j24': '15000', // Skilled
        'i25': '3', 'j25': '12000', // Semi Skilled
        'i26': '2', 'j26': '10000'  // Unskilled
      },
      'Means of Finance details': {
        'h45': '10.5', 'i46': 'Per month', 'i47': '60', 'i48': '1. EMI shared equally over loan Term period', 'i49': '6',
        'h50': '25', 'h52': '12', 'h53': '1',
        'i58': '2024-04-01', 'i59': '12', 'i60': '12', 'i61': '2024-06-01', 'i62': '10', 'i63': '12'
      },
      'Indirect Expenses Increment': {
        'h71': '5', 'h72': '5', 'h73': '5', 'h74': '5', 'h75': '5', 'i76': '2.5'
      },
      'Financial Years': {
        'i78': '2024-25', 'i79': '2025-26', 'i80': '2026-27', 'i81': '2027-28', 'i82': '2028-29', 'i83': '2029-30', 'i84': '2030-31', 'i85': '2031-32'
      },
      'Cost of Project details': {
        'i40': '500000'
      },
      'Schedule for Indirect Expenses': {
         'e249': '12000', 'e250': '5000', 'e270': '25000', 'e278': '10000'
      }
    };

    const testAssets = {
      'Plant and Machinery': {
        '134': { description: 'Sewing Machine', amount: '50000' },
        '135': { description: 'Cutting Table', amount: '20000' }
      },
      'Furniture and Fittings': {
        '187': { description: 'Office Chair', amount: '5000' }
      }
    };

    setFormData(prev => ({
        ...prev,
        ...testData,
        'Schedule for Indirect Expenses': {
            ...prev['Schedule for Indirect Expenses'],
            ...testData['Schedule for Indirect Expenses']
        }
    }));

    setAssetItems(prev => {
        const newAssets = { ...prev };
        Object.keys(testAssets).forEach(key => {
            newAssets[key] = { ...newAssets[key], ...testAssets[key] };
        });
        return newAssets;
    });
  };

  const renderCurrentStep = () => {
    switch (sections[currentStep].key) {
      case 'general':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput('General Information', 'i7', 'Status of Concern', 'text', ['Sole Proprietorship', 'Partnership Firm', 'Private limited Company', 'LLP', 'Society', 'Trust', 'Federation'])}
            {renderInput('General Information', 'i8', 'Name of proprietor / Managing Partner / Managing Director')}
            {renderInput('General Information', 'i9', 'Mobile Number')}
            {renderInput('General Information', 'i10', 'Adhar number (Optional)')}
            {renderInput('General Information', 'i11', 'PAN (Optional)')}
            {renderInput('General Information', 'i12', 'Age')}
            {renderInput('General Information', 'i13', 'Gender', 'text', ['Male', 'Female', 'Others'])}
            {renderInput('General Information', 'i14', 'Sector', 'text', ['Manufacturing sector', 'Service Sector (With stock)', 'Service sector (Without stock)'])}
            {renderInput('General Information', 'i15', 'Nature of Business')}
            {renderInput('General Information', 'i16', 'Address of office/Factory')}
            {renderInput('General Information', 'i17', 'Name of firm/Company (Optional)')}
            {renderInput('General Information', 'i18', 'PAN of firm/Company (Optional)')}
            {renderInput('General Information', 'i19', 'Education Qualification', 'text', ['Below 8th', 'Above 8th', 'SSC 10th+2', 'Graduate', 'Post Graduate'])}
            {renderInput('General Information', 'i20', 'Project covered under which Scheme', 'text', ['PMEGP', 'Mudra', 'Other MSME'])}
            {renderInput('General Information', 'i21', 'Caste', 'text', ['OC', 'SC', 'ST', 'BC', 'Minority'])}
            {renderInput('General Information', 'i22', 'Unit location', 'text', ['Rural', 'Urban'])} 
          </div>
        );

      case 'employment':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Skilled Employees</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Expected Employment Generation', 'i24', 'Number of Skilled Employees', 'number')}
              {renderInput('Expected Employment Generation', 'j24', 'Total Cost (Skilled)', 'number')}
            </div>
            <h3 className="text-lg font-medium text-gray-900">Semi Skilled Employees</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Expected Employment Generation', 'i25', 'Number of Semi Skilled Employees', 'number')}
              {renderInput('Expected Employment Generation', 'j25', 'Total Cost (Semi Skilled)', 'number')}
            </div>
            <h3 className="text-lg font-medium text-gray-900">Unskilled Employees</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput('Expected Employment Generation', 'i26', 'Number of Unskilled Employees', 'number')}
              {renderInput('Expected Employment Generation', 'j26', 'Total Cost (Unskilled)', 'number')}
            </div>
          </div>
        );

      case 'term':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput('Means of Finance details', 'h45', 'Term Loan Rate of Interest', 'number')}
            {renderInput('Means of Finance details', 'i46', 'Installment period', 'text', ['Per month', 'Per Quarter', 'Per Halfyearly', 'Per Annum'])}
            {renderInput('Means of Finance details', 'i47', 'Term Loan Tenure period', 'number')}
            {renderInput('Means of Finance details', 'i48', 'EMI or Principal Amount shared Equally', 'text', ['1. EMI shared equally over loan Term period', '2.Principal amount shard Equally over Loan term period'])}
            {renderInput('Means of Finance details', 'i49', 'Moratorium period (months)', 'number')}
            {renderInput('Means of Finance details', 'h50', 'Margin money for Working capital requirement', 'number')}
            {renderInput('Means of Finance details', 'h52', 'Working capital Loan Rate of Interest', 'number')}
            {renderInput('Means of Finance details', 'h53', 'Processing fees rate', 'number')}
            
            <div className="col-span-2 border-t pt-4 mt-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Schedule Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderInput('Means of Finance details', 'i58', 'From which month first EMI (Term Loan) will be paid', 'date')}
                {renderInput('Means of Finance details', 'i59', 'No of Months EMI\'s paid in 1st financial year', 'number')}
                {renderInput('Means of Finance details', 'i60', 'No of Months EMI\'s paid in Next financial year', 'number')}
                {renderInput('Means of Finance details', 'i61', 'From which month first sale bill will be generated', 'date')}
                {renderInput('Means of Finance details', 'i62', 'No of months Turnover done in first Financial year', 'number')}
                {renderInput('Means of Finance details', 'i63', 'No of months Turnover done in Next Financial year', 'number')}
              </div>
            </div>
          </div>
        );

      case 'indirect':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput('Indirect Expenses Increment', 'h71', 'Employee Related Expenses (lac, of previous year)', 'number')}
            {renderInput('Indirect Expenses Increment', 'h72', 'Administrative & Office Expenses', 'number')}
            {renderInput('Indirect Expenses Increment', 'h73', 'Selling and Distribution Expenses', 'number')}
            {renderInput('Indirect Expenses Increment', 'h74', 'General Overheads', 'number')}
            {renderInput('Indirect Expenses Increment', 'h75', 'Miscellaneous Expenses', 'number')}
            {renderInput('Indirect Expenses Increment', 'i76', 'Average DSCR Ratio Required (min:1.75, max:5.0)', 'number')}
          </div>
        );

      case 'years':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput('Financial Years', 'i78', '1st Financial Year')}
            {renderInput('Financial Years', 'i79', '2nd Financial Year')}
            {renderInput('Financial Years', 'i80', '3rd Financial Year')}
            {renderInput('Financial Years', 'i81', '4th Financial Year')}
            {renderInput('Financial Years', 'i82', '5th Financial Year')}
            {renderInput('Financial Years', 'i83', '6th Financial Year')}
            {renderInput('Financial Years', 'i84', '7th Financial Year')}
            {renderInput('Financial Years', 'i85', '8th Financial Year')}
          </div>
        );

      case 'cost':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput('Cost of Project details', 'i40', 'Working capital Requirement', 'number')}
          </div>
        );

      case 'assets':
        const assetCategories = Object.keys(ASSET_SECTIONS);
        const activeCategoryName = assetCategories[assetActiveTab] || assetCategories[0];
        const activeItems = assetItems[activeCategoryName] || {};
        const sectionConfig = ASSET_SECTIONS[activeCategoryName];
        const maxItems = sectionConfig.end - sectionConfig.start + 1;
        
        // Calculate total for the current category
        const categoryTotal = Object.values(activeItems).reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

        return (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800 mb-2">Schedule for Assets</h3>
              <p className="text-sm text-blue-600">
                Please enter the details for each asset category. Select a category tab to view its items.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pb-3 border-b border-gray-200">
              {assetCategories.map((categoryName, idx) => (
                <button
                  key={categoryName}
                  onClick={() => setAssetActiveTab(idx)}
                  type="button"
                  className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-xs font-medium ${
                    assetActiveTab === idx 
                      ? 'bg-gray-900 text-white' 
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {categoryName}
                </button>
              ))}
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                <h4 className="font-semibold text-gray-800">{activeCategoryName}</h4>
                <div className="px-4 py-1.5 bg-gray-900 text-white rounded-lg">
                  <span className="text-sm font-bold">
                    Total: ₹{categoryTotal.toLocaleString('en-IN')} Lakhs
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-12 gap-3 mb-3">
                <div className="col-span-6 font-semibold text-gray-800 bg-gray-100 p-2 rounded-lg text-xs">
                  Item Description
                </div>
                <div className="col-span-5 font-semibold text-gray-800 bg-gray-100 p-2 rounded-lg text-xs">
                  Amount (₹ in Lakhs)
                </div>
                <div className="col-span-1"></div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
                {Object.keys(activeItems).length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm italic">
                    No items available.
                  </div>
                )}
                {Object.keys(activeItems).sort((a,b) => a - b).map((row) => {
                  const item = activeItems[row];
                  return (
                    <div key={row} className="grid grid-cols-12 gap-3">
                      <input
                        type="text"
                        placeholder="Item description"
                        value={item.description}
                        onChange={(e) => updateAssetItem(activeCategoryName, row, 'description', e.target.value)}
                        className="col-span-6 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        min="0"
                        value={item.amount}
                        onChange={(e) => updateAssetItem(activeCategoryName, row, 'amount', e.target.value)}
                        className="col-span-5 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => removeAssetItem(activeCategoryName, row)}
                        className="col-span-1 px-2 py-2 border-2 border-red-500 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all duration-300 flex items-center justify-center"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => addAssetItem(activeCategoryName)}
                disabled={Object.values(activeItems).filter(item => item.description || item.amount).length >= maxItems}
                className={`mt-3 px-4 py-2 text-xs rounded-lg font-medium transition-all duration-300 flex items-center gap-1.5 ${
                  Object.values(activeItems).filter(item => item.description || item.amount).length >= maxItems
                    ? 'bg-gray-200 cursor-not-allowed text-gray-500 border border-gray-300'
                    : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <PlusIcon className="w-4 h-4" />
                Add Item ({Object.values(activeItems).filter(item => item.description || item.amount).length}/{maxItems})
              </button>

              {/* Loan Requirement Section */}
              {categoryTotal > 0 && (
                <div className="mt-6 pt-4 border-t-2 border-purple-200">
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h5 className="text-sm font-semibold text-purple-800 mb-3 flex items-center gap-2">
                      <CreditCardIcon className="w-4 h-4" />
                      Loan Requirement for {activeCategoryName}
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Loan Percentage Input */}
                      <div>
                        <label className="block text-xs font-medium text-purple-700 mb-1">
                          Loan Percentage (%)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={loanPercentages[activeCategoryName] || ''}
                            onChange={(e) => handleLoanPercentageChange(activeCategoryName, e.target.value)}
                            className="w-full px-3 py-2 text-sm border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                            placeholder="Enter loan %"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500 font-medium">%</span>
                        </div>
                      </div>
                      
                      {/* Loan Amount Input */}
                      <div>
                        <label className="block text-xs font-medium text-purple-700 mb-1">
                          Loan Amount (₹ in Lakhs)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={loanPercentages[activeCategoryName] ? calculateLoanAmount(activeCategoryName, categoryTotal).toFixed(2) : ''}
                            onChange={(e) => handleLoanAmountChange(activeCategoryName, e.target.value, categoryTotal)}
                            className="w-full px-3 py-2 text-sm border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
                            placeholder="Enter loan amount"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500 font-medium">₹</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Summary Display */}
                    <div className="mt-3 p-3 bg-white rounded-lg border border-purple-200">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Category Total:</span>
                        <span className="font-semibold text-gray-900">₹{categoryTotal.toLocaleString('en-IN')} Lakhs</span>
                      </div>
                      <div className="flex justify-between items-center text-sm mt-1">
                        <span className="text-gray-600">Loan Required ({(loanPercentages[activeCategoryName] || 0).toFixed(1)}%):</span>
                        <span className="font-bold text-purple-700">₹{calculateLoanAmount(activeCategoryName, categoryTotal).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakhs</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'expenses':
        const expenseCategories = Object.keys(INDIRECT_EXPENSES_DATA);
        const activeExpenseCategory = expenseCategories[indirectActiveTab] || expenseCategories[0];
        const activeExpenseItems = INDIRECT_EXPENSES_DATA[activeExpenseCategory];

        return (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800 mb-2">Schedule for Indirect Expenses</h3>
              <p className="text-sm text-blue-600">
                Please enter the details for each expense category.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pb-3 border-b border-gray-200">
              {expenseCategories.map((categoryName, idx) => (
                <button
                  key={categoryName}
                  onClick={() => setIndirectActiveTab(idx)}
                  type="button"
                  className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-xs font-medium ${
                    indirectActiveTab === idx 
                      ? 'bg-gray-900 text-white' 
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {categoryName}
                </button>
              ))}
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-gray-800 mb-4">{activeExpenseCategory}</h4>
              <div className="space-y-2">
                {activeExpenseItems.map((item) => renderIndirectExpenseInput(item))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ fontFamily: 'Inter, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap');
        
        h1, h2, h3, h4, h5, h6 {
          font-family: 'Manrope', sans-serif;
        }
        
        body, input, select, textarea, button {
          font-family: 'Inter', sans-serif;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1f2937;
          border-radius: 10px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #111827;
        }
      `}</style>

      <div className="bg-white rounded-xl shadow-soft p-6 max-w-7xl mx-auto">
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 style={{ fontFamily: 'Manrope, sans-serif' }} className="text-2xl font-bold text-gray-900 mb-2">
              Term Loan + CC Loan Application
            </h1>
            <p className="text-gray-600 text-sm">Term Loan + CC Loan</p>
          </div>
          <button
            type="button"
            onClick={handleFillTestData}
            className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Fill Test Data
          </button>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span style={{ fontFamily: 'Manrope, sans-serif' }} className="text-xs font-semibold text-gray-700">
              Step {currentStep + 1} of {sections.length}
            </span>
            <span className="text-xs font-medium text-gray-600">
              {Math.round(((currentStep + 1) / sections.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gray-900 h-2 rounded-full transition-all duration-500 ease-out" 
              style={{ width: `${((currentStep + 1) / sections.length) * 100}%` }} 
            />
          </div>
        </div>

        <div className="mb-6 overflow-x-auto custom-scrollbar pb-2">
          <div className="flex gap-2 min-w-max">
            {sections.map((section, index) => {
              const IconComponent = section.icon;
              return (
                <button
                  key={section.key}
                  type="button"
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all duration-300 whitespace-nowrap flex items-center gap-1.5 ${
                    index === currentStep 
                      ? 'bg-white-900 text-black border border-gray-900'  
                      : index < currentStep
                      ? 'bg-gray-100 text-gray-700 border border-gray-300'
                      : 'bg-white text-gray-500 border border-gray-200 cursor-not-allowed'
                  }`}
                  onClick={() => index <= currentStep && setCurrentStep(index)}
                  disabled={index > currentStep}
                >
                  <IconComponent className="w-4 h-4" />
                  <span className="hidden sm:inline">{section.title}</span>
                  {index < currentStep && <CheckCircleIcon className="w-3.5 h-3.5 text-green-600" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200">
            {React.createElement(sections[currentStep].icon, { className: "w-6 h-6 text-gray-900" })}
            <h2 style={{ fontFamily: 'Manrope, sans-serif' }} className="text-xl font-bold text-gray-900">
              {sections[currentStep].title}
            </h2>
          </div>
          
          <div className="bg-ghostwhite rounded-lg p-4" style={{ backgroundColor: '#F8F8FF' }}>
            {renderCurrentStep()}
          </div>
        </div>

        <div className="flex justify-between items-center gap-4 pt-6 border-t border-gray-200">
          <button 
            type="button"
            className="px-5 py-2 border-2 border-gray-800 text-gray-800 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent font-medium text-sm flex items-center gap-1" 
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Previous
          </button>
          
          {currentStep === sections.length - 1 ? (
            <button 
              type="button"
              className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-300 font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5" 
              onClick={handleSubmit}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 3 8l3-2.709z"></path>
                  </svg>
                  {isEditMode ? 'Updating...' : 'Submitting...'}
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  {isEditMode ? 'Save & Update' : 'Submit Application'}
                </>
              )}
            </button>
          ) : (
            <button 
              type="button"
              className="px-5 py-2 bg-[#9333EA] text-white rounded-lg hover:bg-gray-800 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-gray-300 font-medium text-sm flex items-center gap-1" 
              onClick={handleNext}
            >
              Next
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FRTermLoanCCForm;
