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
  'Plant and Machinery': { start: 134, end: 143, loanCell: 'k29' },
  'Service Equipment': { start: 144, end: 153, loanCell: 'k30' },
  'Shed Construction and Civil works': { start: 154, end: 163, loanCell: 'k31' },
  'Land': { start: 164, end: 166, loanCell: 'k32' },
  'Electrical Items & fittings': { start: 167, end: 175, loanCell: 'k33' },
  'Electronic Items': { start: 176, end: 185, loanCell: 'k34' },
  'Furniture and Fittings': { start: 186, end: 195, loanCell: 'k35' },
  'Vehicles': { start: 196, end: 205, loanCell: 'k36' },
  'Live stock': { start: 206, end: 214, loanCell: 'k37' },
  'Other Assets': { start: 215, end: 224, loanCell: 'k38' },
  'Other Assets (Nil Depreciation)': { start: 225, end: 234, loanCell: 'k39' },
  'Non Current Assets (Deposits , Advances etc)': { start: 235, end: 244, loanCell: 'k40' }
};

const FRTermLoanWithStockForm = ({
  onSubmit,
  initialData = {},
  isEditMode = false,
  reportId = null,
  isProcessing = false,
  onFormDataChange = null
}) => {
  const defaultFormData = {
    'General Information': {
        'i7': '', // Status of Concern
        'i8': '', // Name of proprietor
        'i9': '', // Mobile Number
        'i10': '', // Adhar number
        'i11': '', // PAN of proprietor
        'i12': '', // Age
        'i13': '', // Gender
        'i14': '', // Sector
        'i15': '', // Nature of Business
        'i16': '', // Address
        'i17': '', // Name of firm
        'i18': '', // Type of Entity
        'i19': '', // PAN of firm
        'i20': '', // Education Qualification
        'i21': '', // Project covered under which Scheme
        'i22': '', // Caste
        'i23': ''  // Unit location
    },
    'Expected Employment Generation': {
        'i25': '', 'j25': '', // Skilled
        'i26': '', 'j26': '', // Semi Skilled
        'i27': '', 'j27': ''  // Unskilled
    },
    'Term Loan Details': {
        'i44': '', // Margin money amount
        'h45': '', // Term Loan Rate of Interest
        'i46': '', // Term Loan repayment
        'i47': '', // Term Loan Tenure period
        'i48': '', // EMI or Principal Amount shared Equally
        'i49': '', // Moratorium period
        'h50': '', // Processing fees rate
        'i52': '', // From which month first EMI
        'i53': '', // No of Months EMI's paid in 1st FY
        'i54': '', // No of Months EMI's paid in Next FY
        'i55': '', // From which month first sale bill
        'i56': '', // No of months Turnover done in 1st FY
        'i57': ''  // No of months Turnover done in Next FY
    },
    'Financial Years': {
        'i72': '', 'i73': '', 'i74': '', 'i75': '', 
        'i76': '', 'i77': '', 'i78': '', 'i79': ''
    },
    'Indirect Expenses Increment': {
        'h65': '', // Employee Related Expenses
        'h66': '', // Administrative & Office Expenses
        'h67': '', // Selling and Distribution Expenses
        'h68': '', // General Overheads
        'h69': '', // Miscellaneous Expenses
        'i70': ''  // Average DSCR Ratio Required
    },
    'Schedule for Assets': (() => {
      const assets = {};
      Object.values(ASSET_SECTIONS).forEach(section => {
        for (let i = section.start; i <= section.end; i++) {
          assets[`d${i}`] = ''; // Description
          assets[`e${i}`] = ''; // Amount
        }
      });
      return assets;
    })(),
    'Schedule for Indirect Expenses': {
      'Administrative & Office Expenses': {
        'd249': 'Office rent', 'e249': 0,
        'd250': 'Electricity and water charges', 'e250': 0,
        'd251': 'Telephone, mobile & internet expenses', 'e251': 0,
        'd252': 'Postage and courier charges', 'e252': 0,
        'd253': 'Printing and stationery', 'e253': 0,
        'd254': 'Office maintenance & repairs', 'e254': 0,
        'd255': 'Petrol, Diesel and Gas Charges', 'e255': 0,
        'd256': 'Computer maintenance & AMC', 'e256': 0,
        'd257': 'Legal and professional fees', 'e257': 0,
        'd258': 'Audit fees', 'e258': 0,
        'd259': 'Consultancy charges', 'e259': 0,
        'd260': 'License and registration fees', 'e260': 0,
        'd261': 'Bank charges', 'e261': 0,
        'd262': 'Software subscription fees', 'e262': 0,
        'd263': 'Security expenses', 'e263': 0,
        'd264': 'Office cleaning expenses', 'e264': 0,
        'd265': 'Staff welfare expenses', 'e265': 0,
        'd266': 'Conveyance expenses', 'e266': 0,
        'd267': 'Travelling expenses (non-production staff)', 'e267': 0,
        'd268': 'Meeting & conference expenses', 'e268': 0,
        'd269': 'Other Administrative & Office Expenses', 'e269': 0
      },
      'Employee Related Expenses': {
        'd270': 'Salaries and wages (office & admin staff)', 'e270': 22000,
        'd271': 'Provident fund and ESI contribution', 'e271': 0,
        'd272': 'Gratuity and pension', 'e272': 0,
        'd273': 'Staff training and development', 'e273': 0,
        'd274': 'Recruitment expenses', 'e274': 0,
        'd275': 'Employee insurance', 'e275': 0,
        'd276': 'Refreshments & canteen expenses (office staff)', 'e276': 0,
        'd277': 'Other Employee related expenses', 'e277': 0
      },
      'Selling and Distribution Expenses': {
        'd278': 'Advertising & publicity', 'e278': 0,
        'd279': 'Sales promotion expenses', 'e279': 0,
        'd280': 'Trade show / exhibition expenses', 'e280': 0,
        'd281': 'Dealer commission', 'e281': 0,
        'd282': 'Freight inward', 'e282': 0,
        'd283': 'Freight and forwarding (outward)', 'e283': 0,
        'd284': 'Packing and delivery expenses', 'e284': 0,
        'd285': 'Customer discounts / rebates', 'e285': 0,
        'd286': 'Warranty & after-sales service expenses', 'e286': 0,
        'd287': 'Bad debts written off', 'e287': 0,
        'd288': 'Business entertainment expenses', 'e288': 0,
        'd289': 'Other Selling and Distribution Expenses', 'e289': 8000
      },
      'General Overheads': {
        'd290': 'Insurance (office, employee, general liability)', 'e290': 0,
        'd291': 'Repairs & maintenance (non-production)', 'e291': 0,
        'd292': 'Subscription & membership fees', 'e292': 0,
        'd293': 'Vehicle running expenses (admin vehicles)', 'e293': 0,
        'd294': 'Fuel & maintenance for delivery vehicles', 'e294': 0,
        'd295': 'Rent, rates, and taxes (non-factory premises)', 'e295': 0,
        'd296': 'AMC (Annual Maintenance Contracts)', 'e296': 0,
        'd297': 'Other General Overhead expenses', 'e297': 10000
      },
      'Miscellaneous Expenses': {
        'd298': 'Donation & charity (if not CSR)', 'e298': 0,
        'd299': 'CSR expenses', 'e299': 0,
        'd300': 'Loss on sale of fixed assets', 'e300': 0,
        'd301': 'Provision for doubtful debts', 'e301': 0,
        'd302': 'Entertainment & hospitality', 'e302': 0,
        'd303': 'Gifts and samples', 'e303': 0,
        'd304': 'Internet domain renewal & web hosting', 'e304': 0,
        'd305': 'Miscellaneous expenses', 'e305': 0
      }
    }
  };

  const [formData, setFormData] = useState(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      const merged = { ...defaultFormData };
      for (const key in initialData) {
        if (initialData.hasOwnProperty(key)) {
          if (typeof initialData[key] === 'object' && initialData[key] !== null && typeof merged[key] === 'object' && merged[key] !== null) {
            merged[key] = { ...merged[key], ...initialData[key] };
          } else {
            merged[key] = initialData[key];
          }
        }
      }
      return merged;
    }
    return defaultFormData;
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [activeAssetTab, setActiveAssetTab] = useState(0);

  // Loan percentage state for each asset category (maps to K28-K39)
  const [loanPercentages, setLoanPercentages] = useState(() => {
    if (initialData && initialData['Asset Loan Percentages']) {
      return initialData['Asset Loan Percentages'];
    }
    // Default all categories to 0%
    const defaults = {};
    Object.keys(ASSET_SECTIONS).forEach(category => {
      defaults[category] = 0;
    });
    return defaults;
  });

  // Track visited asset categories
  const [visitedAssetCategories, setVisitedAssetCategories] = useState(new Set([0]));

  // Track categories that have items entered
  const [categoriesWithItems, setCategoriesWithItems] = useState(new Set());

  // Error states for validation
  const [assetValidationErrors, setAssetValidationErrors] = useState({});

  const sections = [
    { key: 'general', title: 'General Information', icon: DocumentTextIcon },
    { key: 'employment', title: 'Expected Employment Generation', icon: ChartBarIcon },
    { key: 'term', title: 'Term Loan Details', icon: CreditCardIcon },
    { key: 'years', title: 'Financial Years', icon: CalendarIcon },
    { key: 'indirect', title: 'Indirect Expenses Increment', icon: CurrencyDollarIcon },
    { key: 'assets', title: 'Schedule for Assets', icon: BuildingOfficeIcon },
    { key: 'expenses', title: 'Schedule for Indirect Expenses', icon: CurrencyDollarIcon }
  ];

  useEffect(() => {
    if (onFormDataChange) {
      onFormDataChange(formData);
    }
  }, [formData, onFormDataChange]);

  // Load loan percentages from initialData if available
  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      if (initialData['Asset Loan Percentages']) {
        setLoanPercentages(initialData['Asset Loan Percentages']);
      }
    }
  }, [initialData]);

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

  const requiredFields = {
    'General Information': ['i7', 'i8', 'i9', 'i14', 'i15', 'i16', 'i18', 'i20', 'i21', 'i22', 'i23'],
    'Expected Employment Generation': ['i25', 'i26', 'i27'],
    'Term Loan Details': ['i44', 'h45', 'i46', 'i47', 'i48', 'i49', 'h50', 'i52', 'i53', 'i54', 'i55', 'i56', 'i57'],
    'Financial Years': ['i72', 'i73', 'i74', 'i75', 'i76', 'i77', 'i78', 'i79'],
    'Indirect Expenses Increment': ['h65', 'h66', 'h67', 'h68', 'h69', 'i70'],
    'Schedule for Assets': [],
    'Schedule for Indirect Expenses': []
  };

  const canProceed = useMemo(() => {
    const currentSection = sections[currentStep];
    const sectionKey = currentSection.key;
    
    const sectionDataKeys = {
      'general': 'General Information',
      'employment': 'Expected Employment Generation',
      'term': 'Term Loan Details',
      'years': 'Financial Years',
      'indirect': 'Indirect Expenses Increment',
      'assets': 'Schedule for Assets',
      'expenses': 'Schedule for Indirect Expenses'
    };
    
    const dataKey = sectionDataKeys[sectionKey];
    const required = requiredFields[dataKey] || [];
    
    // Special validation for Schedule for Assets
    if (sectionKey === 'assets') {
      const assetCategories = Object.keys(ASSET_SECTIONS);
      
      // Check if all categories have been visited
      if (visitedAssetCategories.size < assetCategories.length) {
        return false;
      }
      
      // Check that categories with items have loan percentages
      for (const categoryName of categoriesWithItems) {
        const loanPercentage = loanPercentages[categoryName];
        if (loanPercentage === undefined || loanPercentage === null || loanPercentage === '' || loanPercentage === 0) {
          return false;
        }
      }
      
      return true;
    }
    
    if (required.length === 0) return true;
    
    const sectionData = formData[dataKey] || {};
    return required.every(fieldId => {
      const value = sectionData[fieldId];
      return value !== undefined && value !== null && value !== '';
    });
  }, [formData, currentStep, sections, visitedAssetCategories, categoriesWithItems, loanPercentages]);

  const handleFieldChange = useCallback((sectionTitle, fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [sectionTitle]: {
        ...prev[sectionTitle],
        [fieldId]: value
      }
    }));
  }, []);

  const handleAssetChange = useCallback((assetKey, value) => {
    setFormData(prev => ({
      ...prev,
      'Schedule for Assets': {
        ...prev['Schedule for Assets'],
        [assetKey]: value
      }
    }));
  }, []);

  const handleExpenseChange = useCallback((category, expenseKey, value) => {
    setFormData(prev => ({
      ...prev,
      'Schedule for Indirect Expenses': {
        ...prev['Schedule for Indirect Expenses'],
        [category]: {
          ...prev['Schedule for Indirect Expenses'][category],
          [expenseKey]: value
        }
      }
    }));
  }, []);

  const getAssetItems = useCallback((sectionName) => {
    const section = ASSET_SECTIONS[sectionName];
    if (!section) return [];
    const items = [];
    for (let i = section.start; i <= section.end; i++) {
      const desc = formData['Schedule for Assets'][`d${i}`];
      const amount = formData['Schedule for Assets'][`e${i}`];
      // Show row if it has data, or if it's the first row and no data exists in the section (optional, but good for UX)
      // Actually, for "Add Item" logic, we just want to show rows that are "active".
      // Since we don't have an "active" flag, we infer it from data presence.
      // But if user clears data, the row disappears? That's bad.
      // We should probably show all rows that have data, plus one empty row if available?
      // Or just rely on "Add Item" to find the next empty row and "activate" it by setting a placeholder or just rendering it.
      // But wait, if the data is empty, how do we know it's "added"?
      // We can check if the key exists in formData? No, we initialized all keys.
      // Let's assume "added" means description or amount is not empty string.
      if (desc !== '' || amount !== '') {
        items.push({ row: i, description: desc, amount: amount });
      }
    }
    return items;
  }, [formData]);

  const addAssetItem = useCallback((sectionName) => {
    const section = ASSET_SECTIONS[sectionName];
    let emptyRow = -1;
    for (let i = section.start; i <= section.end; i++) {
      const desc = formData['Schedule for Assets'][`d${i}`];
      const amount = formData['Schedule for Assets'][`e${i}`];
      if ((desc === '' || desc === undefined) && (amount === '' || amount === undefined || amount === 0)) {
        emptyRow = i;
        break;
      }
    }
    
    if (emptyRow !== -1) {
      setFormData(prev => ({
        ...prev,
        'Schedule for Assets': {
          ...prev['Schedule for Assets'],
          [`d${emptyRow}`]: 'New Item', 
          [`e${emptyRow}`]: 0
        }
      }));
      // Track that this category now has items
      setCategoriesWithItems(prev => new Set([...prev, sectionName]));
    } else {
      alert('Maximum items reached for this category.');
    }
  }, [formData]);

  const updateAssetItem = useCallback((row, field, value) => {
    // Find which category this row belongs to
    let categoryName = null;
    for (const [cat, config] of Object.entries(ASSET_SECTIONS)) {
      if (row >= config.start && row <= config.end) {
        categoryName = cat;
        break;
      }
    }

    setFormData(prev => {
      const newData = {
        ...prev,
        'Schedule for Assets': {
          ...prev['Schedule for Assets'],
          [`${field}${row}`]: value
        }
      };

      // Track categories with items
      if (categoryName) {
        const section = ASSET_SECTIONS[categoryName];
        let hasItems = false;
        for (let i = section.start; i <= section.end; i++) {
          const desc = newData['Schedule for Assets'][`d${i}`] || '';
          const amount = newData['Schedule for Assets'][`e${i}`] || '';
          if (desc !== '' || (amount !== '' && amount !== 0 && amount !== '0')) {
            hasItems = true;
            break;
          }
        }
        
        setCategoriesWithItems(prev => {
          const newSet = new Set(prev);
          if (hasItems) {
            newSet.add(categoryName);
          } else {
            newSet.delete(categoryName);
          }
          return newSet;
        });
      }

      return newData;
    });
  }, []);

  const removeAssetItem = useCallback((row) => {
    // Find which category this row belongs to
    let categoryName = null;
    for (const [cat, config] of Object.entries(ASSET_SECTIONS)) {
      if (row >= config.start && row <= config.end) {
        categoryName = cat;
        break;
      }
    }

    setFormData(prev => {
      const newData = {
        ...prev,
        'Schedule for Assets': {
          ...prev['Schedule for Assets'],
          [`d${row}`]: '',
          [`e${row}`]: ''
        }
      };

      // Check if category still has items after removal
      if (categoryName) {
        const section = ASSET_SECTIONS[categoryName];
        let hasItems = false;
        for (let i = section.start; i <= section.end; i++) {
          const desc = newData['Schedule for Assets'][`d${i}`] || '';
          const amount = newData['Schedule for Assets'][`e${i}`] || '';
          if (desc !== '' || (amount !== '' && amount !== 0 && amount !== '0')) {
            hasItems = true;
            break;
          }
        }
        
        if (!hasItems) {
          setCategoriesWithItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(categoryName);
            return newSet;
          });
        }
      }

      return newData;
    });
  }, []);

  const fillTestData = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      'General Information': {
        'i7': 'Sole Proprietorship',
        'i8': 'John Doe',
        'i9': '9876543210',
        'i10': '123456789012',
        'i11': 'ABCDE1234F',
        'i12': '35',
        'i13': 'Male',
        'i14': 'Manufacturing sector',
        'i15': 'Manufacturing of Goods',
        'i16': '123 Industrial Area',
        'i17': 'JD Enterprises',
        'i18': 'New',
        'i19': 'ABCDE1234F',
        'i20': 'Graduate',
        'i21': 'PMEGP',
        'i22': 'OC',
        'i23': 'Urban'
      },
      'Expected Employment Generation': {
        'i25': '5', 'j25': '100000',
        'i26': '3', 'j26': '45000',
        'i27': '2', 'j27': '20000'
      },
      'Term Loan Details': {
        'i44': '500000',
        'h45': '10',
        'i46': 'Per month',
        'i47': '60',
        'i48': 'EMI shared equally over loan Term period',
        'i49': '6',
        'h50': '1',
        'i52': '2025-04-01',
        'i53': '12',
        'i54': '12',
        'i55': '2025-04-01',
        'i56': '12',
        'i57': '12'
      },
      'Financial Years': {
        'i72': '2024-25', 'i73': '2025-26', 'i74': '2026-27', 'i75': '2027-28',
        'i76': '2028-29', 'i77': '2029-30', 'i78': '2030-31', 'i79': '2031-32'
      },
      'Indirect Expenses Increment': {
        'h65': '5', 'h66': '2', 'h67': '2', 'h68': '1', 'h69': '1', 'i70': '2.5'
      }
    }));
  }, []);

  // Handle asset tab switching with validation
  const handleAssetTabChange = (newTabIndex) => {
    const assetCategories = Object.keys(ASSET_SECTIONS);
    const currentCategoryName = assetCategories[activeAssetTab];
    const currentItems = getAssetItems(currentCategoryName);
    const hasItems = currentItems.some(item => item.description.trim() !== '' || (item.amount && item.amount !== 0));
    
    // If current category has items, validate loan percentage
    if (hasItems) {
      const loanPercentage = loanPercentages[currentCategoryName];
      if (loanPercentage === undefined || loanPercentage === null || loanPercentage === '' || loanPercentage === 0) {
        setAssetValidationErrors(prev => ({
          ...prev,
          [currentCategoryName]: 'Please enter Loan Percentage (%) before switching to another category.'
        }));
        return; // Prevent tab switch
      }
    }

    // Clear any existing error for current category
    setAssetValidationErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[currentCategoryName];
      return newErrors;
    });

    // Mark both current and new category as visited
    setVisitedAssetCategories(prev => new Set([...prev, activeAssetTab, newTabIndex]));
    
    // Switch to new tab
    setActiveAssetTab(newTabIndex);
  };

  const handleNext = () => {
    if (canProceed && currentStep < sections.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    const extractCellData = (obj, result = {}) => {
      for (const [key, value] of Object.entries(obj)) {
        if (/^[a-z]+\d+$/i.test(key)) {
          result[key] = value;
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          extractCellData(value, result);
        }
      }
      return result;
    };

    const excelData = extractCellData(formData);

    // Build loan percentages mapping for Excel cells K28-K39
    const loanPercentageCells = {};
    Object.entries(ASSET_SECTIONS).forEach(([categoryName, config]) => {
      if (config.loanCell) {
        loanPercentageCells[config.loanCell] = loanPercentages[categoryName] || 0;
      }
    });

    onSubmit({ 
      excelData,
      'Asset Loan Percentages': loanPercentages,
      'Loan Percentage Cells': loanPercentageCells
    });
  };

  const renderCurrentStep = () => {
    switch (sections[currentStep].key) {
      case 'general':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Status of Concern</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i7']}
                onChange={(e) => handleFieldChange('General Information', 'i7', e.target.value)}
              >
                <option value="">Select Status</option>
                <option value="Sole Proprietorship">Sole Proprietorship</option>
                <option value="Partnership Firm">Partnership Firm</option>
                <option value="Private limited Company">Private limited Company</option>
                <option value="LLP">LLP</option>
                <option value="Society">Society</option>
                <option value="Trust">Trust</option>
                <option value="Federation">Federation</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Name of Proprietor/MD</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i8']}
                onChange={(e) => handleFieldChange('General Information', 'i8', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i9']}
                onChange={(e) => handleFieldChange('General Information', 'i9', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Adhar Number (Optional)</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i10']}
                onChange={(e) => handleFieldChange('General Information', 'i10', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">PAN of Proprietor (Optional)</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i11']}
                onChange={(e) => handleFieldChange('General Information', 'i11', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Age</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i12']}
                onChange={(e) => handleFieldChange('General Information', 'i12', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Gender</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i13']}
                onChange={(e) => handleFieldChange('General Information', 'i13', e.target.value)}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Others">Others</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Sector</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i14']}
                onChange={(e) => handleFieldChange('General Information', 'i14', e.target.value)}
              >
                <option value="">Select Sector</option>
                <option value="Manufacturing sector">Manufacturing sector</option>
                <option value="Service Sector (With stock)">Service Sector (With stock)</option>
                <option value="Service sector (Without stock)">Service sector (Without stock)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Nature of Business</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i15']}
                onChange={(e) => handleFieldChange('General Information', 'i15', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i16']}
                onChange={(e) => handleFieldChange('General Information', 'i16', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Name of Firm/Company (Optional)</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i17']}
                onChange={(e) => handleFieldChange('General Information', 'i17', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Type of Entity</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i18']}
                onChange={(e) => handleFieldChange('General Information', 'i18', e.target.value)}
              >
                <option value="">Select Type</option>
                <option value="New">New</option>
                <option value="Existing">Existing</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">PAN of Firm/Company (Optional)</label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i19']}
                onChange={(e) => handleFieldChange('General Information', 'i19', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Education Qualification</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i20']}
                onChange={(e) => handleFieldChange('General Information', 'i20', e.target.value)}
              >
                <option value="">Select Qualification</option>
                <option value="Below 8th">Below 8th</option>
                <option value="Above 8th">Above 8th</option>
                <option value="SSC 10th+2">SSC 10th+2</option>
                <option value="Graduate">Graduate</option>
                <option value="Post Graduate">Post Graduate</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Scheme</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i21']}
                onChange={(e) => handleFieldChange('General Information', 'i21', e.target.value)}
              >
                <option value="">Select Scheme</option>
                <option value="PMEGP">PMEGP</option>
                <option value="Mudra">Mudra</option>
                <option value="Other MSME">Other MSME</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Caste</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i22']}
                onChange={(e) => handleFieldChange('General Information', 'i22', e.target.value)}
              >
                <option value="">Select Caste</option>
                <option value="OC">OC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="BC">BC</option>
                <option value="Minority">Minority</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Unit Location</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['General Information']['i23']}
                onChange={(e) => handleFieldChange('General Information', 'i23', e.target.value)}
              >
                <option value="">Select Location</option>
                <option value="Rural">Rural</option>
                <option value="Urban">Urban</option>
              </select>
            </div>
          </div>
        );

      case 'employment':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Skilled Employees</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['i25']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'i25', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Total Cost (Skilled)</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['j25']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'j25', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Semi Skilled Employees</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['i26']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'i26', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Total Cost (Semi Skilled)</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['j26']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'j26', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Unskilled Employees</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['i27']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'i27', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Total Cost (Unskilled)</label>
                <input
                  type="number"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Expected Employment Generation']['j27']}
                  onChange={(e) => handleFieldChange('Expected Employment Generation', 'j27', e.target.value)}
                />
              </div>
            </div>
          </div>
        );

      case 'term':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Interest Rate (%)</label>
              <input
                type="number"
                step="0.01"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['h45']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'h45', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Repayment Frequency</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i46']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i46', e.target.value)}
              >
                <option value="">Select Frequency</option>
                <option value="Per month">Per month</option>
                <option value="Per Quarter">Per Quarter</option>
                <option value="Per Halfyearly">Per Halfyearly</option>
                <option value="Per Annum">Per Annum</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Tenure (Months)</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i47']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i47', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Repayment Type</label>
              <select
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i48']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i48', e.target.value)}
              >
                <option value="">Select Type</option>
                <option value="EMI shared equally over loan Term period">EMI shared equally</option>
                <option value="Principal amount shard Equally over Loan term period">Principal shared equally</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Moratorium Period (Months)</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i49']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i49', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Processing Fees Rate (%)</label>
              <input
                type="number"
                step="0.01"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['h50']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'h50', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">First EMI Date</label>
              <input
                type="date"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i52']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i52', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">EMIs in 1st FY</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i53']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i53', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">EMIs in Next FY</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i54']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i54', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">First Sale Bill Date</label>
              <input
                type="date"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i55']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i55', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Turnover Months (1st FY)</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i56']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i56', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Turnover Months (Next FY)</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Term Loan Details']['i57']}
                onChange={(e) => handleFieldChange('Term Loan Details', 'i57', e.target.value)}
              />
            </div>
          </div>
        );

      case 'years':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['i72', 'i73', 'i74', 'i75', 'i76', 'i77', 'i78', 'i79'].map((fieldId, idx) => (
              <div key={fieldId} className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">{idx + 1}st Financial Year</label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={formData['Financial Years'][fieldId]}
                  onChange={(e) => handleFieldChange('Financial Years', fieldId, e.target.value)}
                >
                  <option value="">Select Year</option>
                  {generateFinancialYearOptions().map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        );

      case 'indirect':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Employee Related Expenses (Prev Year)</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['h65']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h65', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Administrative & Office Expenses</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['h66']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h66', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Selling and Distribution Expenses</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['h67']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h67', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">General Overheads</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['h68']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h68', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Miscellaneous Expenses</label>
              <input
                type="number"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['h69']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h69', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Average DSCR Ratio Required</label>
              <input
                type="number"
                step="0.01"
                min="1.75"
                max="5.0"
                className="w-full p-2 border border-gray-300 rounded-md"
                value={formData['Indirect Expenses Increment']['i70']}
                onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'i70', e.target.value)}
              />
            </div>
          </div>
        );

      case 'assets':
        const assetCategories = Object.keys(ASSET_SECTIONS);
        const activeCategoryName = assetCategories[activeAssetTab] || assetCategories[0];
        const activeItems = getAssetItems(activeCategoryName);
        const sectionConfig = ASSET_SECTIONS[activeCategoryName];
        const maxItems = sectionConfig.end - sectionConfig.start + 1;
        
        // Calculate total for the current category
        const categoryTotal = activeItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

        return (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800 mb-2">Schedule for Assets</h3>
              <p className="text-sm text-blue-600">
                Please enter the details for each asset category. Select a category tab to view its items.
              </p>
              <div className="mt-3 p-3 bg-white rounded-lg border border-blue-200">
                <p className="text-sm text-blue-700">
                  <strong>Progress:</strong> {visitedAssetCategories.size} of {assetCategories.length} categories visited. 
                  {visitedAssetCategories.size < assetCategories.length && (
                    <span className="text-red-600 font-medium">Please visit all categories before proceeding.</span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-3 border-b border-gray-200">
              {assetCategories.map((categoryName, idx) => (
                <button
                  key={categoryName}
                  onClick={() => handleAssetTabChange(idx)}
                  type="button"
                  className={`px-3 py-1.5 rounded-lg transition-all duration-300 text-xs font-medium ${
                    activeAssetTab === idx 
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

              {/* Display validation errors */}
              {assetValidationErrors[activeCategoryName] && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 font-medium">{assetValidationErrors[activeCategoryName]}</p>
                </div>
              )}
              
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
                {activeItems.length === 0 && (
                  <div className="text-center py-4 text-gray-500 text-sm italic">
                    No items added yet. Click "Add Item" to start.
                  </div>
                )}
                {activeItems.map((item) => (
                  <div key={item.row} className="grid grid-cols-12 gap-3">
                    <input
                      type="text"
                      placeholder="Item description"
                      value={item.description}
                      onChange={(e) => updateAssetItem(item.row, 'd', e.target.value)}
                      className="col-span-6 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      min="0"
                      value={item.amount}
                      onChange={(e) => updateAssetItem(item.row, 'e', e.target.value)}
                      className="col-span-5 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeAssetItem(item.row)}
                      className="col-span-1 px-2 py-2 border-2 border-red-500 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all duration-300 flex items-center justify-center"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => addAssetItem(activeCategoryName)}
                disabled={activeItems.length >= maxItems}
                className={`mt-3 px-4 py-2 text-xs rounded-lg font-medium transition-all duration-300 flex items-center gap-1.5 ${
                  activeItems.length >= maxItems
                    ? 'bg-gray-200 cursor-not-allowed text-gray-500 border border-gray-300'
                    : 'border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white'
                }`}
              >
                <PlusIcon className="w-4 h-4" />
                Add Item ({activeItems.length}/{maxItems})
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
                        <span className="text-gray-600">Loan Required ({(loanPercentages[activeCategoryName] || 0).toFixed ? (loanPercentages[activeCategoryName] || 0).toFixed(1) : (loanPercentages[activeCategoryName] || 0)}%):</span>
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
        return (
          <div className="space-y-6">
            {Object.entries(formData['Schedule for Indirect Expenses']).map(([category, expenses]) => (
              <div key={category} className="border rounded-lg p-4">
                <h3 className="font-semibold mb-4">{category}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(expenses).map(([key, value]) => {
                    if (key.startsWith('d')) return null; // Skip label keys
                    if (key === 'totalComponents') return null;
                    
                    // Find corresponding label key (e.g., e249 -> d249)
                    const labelKey = 'd' + key.substring(1);
                    const label = expenses[labelKey];
                    
                    return (
                      <div key={key} className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">{label}</label>
                        <input
                          type="number"
                          className="w-full p-2 border border-gray-300 rounded-md"
                          value={value}
                          onChange={(e) => handleExpenseChange(category, key, e.target.value)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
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
        <div className="mb-6">
          <h1 style={{ fontFamily: 'Manrope, sans-serif' }} className="text-2xl font-bold text-gray-900 mb-2">
            Term Loan Application Form
          </h1>
          <p className="text-gray-600 text-sm">Manufacturing & Service Sector (With Stock)</p>
        </div>

        <div className="mb-4 flex justify-center">
          <button 
            className="px-4 py-2 border-2 border-gray-800 text-gray-800 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-300 text-xs font-medium" 
            onClick={fillTestData}
            type="button"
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
              disabled={!canProceed}
            >
              Next
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {!canProceed && currentStep < sections.length - 1 && (
          <div className="mt-3 text-xs text-red-600 text-center">
            Please fill all required fields to proceed
          </div>
        )}
      </div>
    </div>
  );
};

export default FRTermLoanWithStockForm;
