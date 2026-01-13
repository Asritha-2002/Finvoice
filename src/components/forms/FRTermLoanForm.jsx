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
  return options;
};

// Asset categories with row ranges and loan cell mappings (K28-K39)
const ASSET_SECTIONS = {
  'Plant and Machinery': { start: 122, end: 131, loanCell: 'k28' },
  'Service Equipment': { start: 132, end: 141, loanCell: 'k29' },
  'Shed Construction and Civil works': { start: 142, end: 151, loanCell: 'k30' },
  'Land': { start: 152, end: 154, loanCell: 'k31' },
  'Electrical Items & fittings': { start: 155, end: 164, loanCell: 'k32' },
  'Electronic Items': { start: 165, end: 174, loanCell: 'k33' },
  'Furniture and Fittings': { start: 175, end: 184, loanCell: 'k34' },
  'Vehicles': { start: 185, end: 194, loanCell: 'k35' },
  'Live stock': { start: 195, end: 203, loanCell: 'k36' },
  'Other Assets': { start: 204, end: 213, loanCell: 'k37' },
  'Other Assets (Including Amortisable Assets)': { start: 214, end: 223, loanCell: 'k38' },
  'Non Current Assets (Deposits , Advances etc)': { start: 224, end: 233, loanCell: 'k39' }
};

const FRTermLoanForm = ({
  onSubmit,
  initialData = {},
  isEditMode = false,
  reportId = null,
  isProcessing = false,
  onFormDataChange = null
}) => {
  const defaultFormData = {
    'General Information': {},
    'Expected Employment Generation': {},
    'Term Loan Details': {},
    'Indirect Expenses Increment': {},
    'Cost of Project': {},
    'Schedule for Assets': {},
    'Schedule for Indirect Expenses': {
      'Administrative & Office Expenses': {
        'd238': 'Office rent', 'e238': 0,
        'd239': 'Electricity and water charges', 'e239': 0,
        'd240': 'Telephone, mobile & internet expenses', 'e240': 0,
        'd241': 'Postage and courier charges', 'e241': 0,
        'd242': 'Printing and stationery', 'e242': 0,
        'd243': 'Office maintenance & repairs', 'e243': 0,
        'd244': 'Petrol, Diesel and Gas Charges', 'e244': 0,
        'd245': 'Computer maintenance & AMC', 'e245': 0,
        'd246': 'Legal and professional fees', 'e246': 0,
        'd247': 'Audit fees', 'e247': 0,
        'd248': 'Consultancy charges', 'e248': 0,
        'd249': 'License and registration fees', 'e249': 0,
        'd250': 'Bank charges', 'e250': 0,
        'd251': 'Software subscription fees', 'e251': 0,
        'd252': 'Security expenses', 'e252': 0,
        'd253': 'Office cleaning expenses', 'e253': 0,
        'd254': 'Staff welfare expenses', 'e254': 0,
        'd255': 'Conveyance expenses', 'e255': 0,
        'd256': 'Travelling expenses (non-production staff)', 'e256': 0,
        'd257': 'Meeting & conference expenses', 'e257': 0,
        'd258': 'Other Administrative & Office Expenses', 'e258': 0
      },
      'Employee Related Expenses': {
        'd260': 'Provident fund and ESI contribution', 'e260': 0,
        'd261': 'Gratuity and pension', 'e261': 0,
        'd262': 'Staff training and development', 'e262': 0,
        'd263': 'Recruitment expenses', 'e263': 0,
        'd264': 'Employee insurance', 'e264': 0,
        'd265': 'Refreshments & canteen expenses (office staff)', 'e265': 0,
        'd266': 'Other Employee related expenses', 'e266': 0
      },
      'Selling and Distribution Expenses': {
        'd267': 'Advertising & publicity', 'e267': 0,
        'd268': 'Sales promotion expenses', 'e268': 0,
        'd269': 'Trade show / exhibition expenses', 'e269': 0,
        'd270': 'Dealer commission', 'e270': 0,
        'd271': 'Freight inward', 'e271': 0,
        'd272': 'Freight and forwarding (outward)', 'e272': 0,
        'd273': 'Packing and delivery expenses', 'e273': 0,
        'd274': 'Customer discounts / rebates', 'e274': 0,
        'd275': 'Warranty & after-sales service expenses', 'e275': 0,
        'd276': 'Bad debts written off', 'e276': 0,
        'd277': 'Business entertainment expenses', 'e277': 0.08,
        'd278': 'Other Selling and Distribution Expenses', 'e278': 8000
      },
      'General Overheads': {
        'd279': 'Insurance (office, employee, general liability)', 'e279': 0,
        'd280': 'Repairs & maintenance (non-production)', 'e280': 0,
        'd281': 'Subscription & membership fees', 'e281': 0,
        'd282': 'Vehicle running expenses (admin vehicles)', 'e282': 0,
        'd283': 'Fuel & maintenance for delivery vehicles', 'e283': 0,
        'd284': 'Rent, rates, and taxes (non-factory premises)', 'e284': 0,
        'd285': 'AMC (Annual Maintenance Contracts)', 'e285': 0,
        'd286': 'Other General Overhead expenses', 'e286': 0.1
      },
      'Miscellaneous Expenses': {
        'd287': 'Donation & charity (if not CSR)', 'e287': 0,
        'd288': 'CSR expenses', 'e288': 0,
        'd289': 'Loss on sale of fixed assets', 'e289': 0,
        'd290': 'Provision for doubtful debts', 'e290': 0,
        'd291': 'Entertainment & hospitality', 'e291': 0,
        'd292': 'Gifts and samples', 'e292': 0,
        'd293': 'Internet domain renewal & web hosting', 'e293': 0,
        'd294': 'Miscellaneous expenses', 'e294': 0
      }
    }
  };

  const [formData, setFormData] = useState(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      // Merge initialData with default structure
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

  // Loan amount state for each asset category (direct entry)
  const [loanAmounts, setLoanAmounts] = useState(() => {
    if (initialData && initialData['Asset Loan Amounts']) {
      return initialData['Asset Loan Amounts'];
    }
    // Default all categories to empty
    const defaults = {};
    Object.keys(ASSET_SECTIONS).forEach(category => {
      defaults[category] = '';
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
    { key: 'indirect', title: 'Indirect Expenses Increment', icon: CurrencyDollarIcon },
    { key: 'assets', title: 'Schedule for Assets', icon: BuildingOfficeIcon },
    { key: 'expenses', title: 'Schedule for Indirect Expenses', icon: CurrencyDollarIcon }
  ];

  useEffect(() => {
    if (initialData && isEditMode) {
      setFormData(prevFormData => {
        const merged = { ...prevFormData };
        for (const sectionKey in initialData) {
          if (initialData.hasOwnProperty(sectionKey)) {
            if (typeof initialData[sectionKey] === 'object' && initialData[sectionKey] !== null &&
                typeof merged[sectionKey] === 'object' && merged[sectionKey] !== null &&
                !Array.isArray(initialData[sectionKey])) {
              merged[sectionKey] = { ...merged[sectionKey], ...initialData[sectionKey] };
            } else {
              merged[sectionKey] = initialData[sectionKey];
            }
          }
        }
        return merged;
      });
    }
  }, [initialData, isEditMode]);

  useEffect(() => {
    if (onFormDataChange) {
      onFormDataChange(formData);
    }
  }, [formData, onFormDataChange]);

  // Define required fields for each section
  const requiredFields = {
    'General Information': ['i7', 'i8', 'i9', 'i14', 'i15', 'i16', 'i19', 'i20', 'i21', 'i22'],
    'Expected Employment Generation': ['i24', 'i25', 'i26'],
    'Term Loan Details': ['i45', 'i46', 'i47', 'i48', 'h49', 'i51', 'i52', 'i53', 'i56'],
    'Indirect Expenses Increment': ['h64', 'h65', 'h66', 'h67', 'h68'],
    'Schedule for Assets': [], // Add required fields if any
    'Schedule for Indirect Expenses': [] // Add required fields if any
  };

  // Check if current step can proceed
  const canProceed = useMemo(() => {
    const currentSection = sections[currentStep];
    const sectionKey = currentSection.key;
    const sectionTitle = currentSection.title;
    
    // Map section keys to data keys
    const sectionDataKeys = {
      'general': 'General Information',
      'employment': 'Expected Employment Generation',
      'term': 'Term Loan Details',
      'indirect': 'Indirect Expenses Increment',
      'cost': 'Cost of Project',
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
    
    if (required.length === 0) return true; // No required fields for this section
    
    const sectionData = formData[dataKey] || {};
    return required.every(fieldId => {
      const value = sectionData[fieldId];
      return value !== undefined && value !== null && value !== '';
    });
  }, [formData, currentStep, sections]);

  const handleFieldChange = useCallback((sectionTitle, fieldId, value) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [sectionTitle]: {
          ...prev[sectionTitle],
          [fieldId]: value
        }
      };

      // Auto-calculate employment generation if this is employment section
      if (sectionTitle === 'Expected Employment Generation') {
        // Manual entry only - no auto-calculation for costs
      }

      return newData;
    });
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

  // Get total cost for a category
  const getCategoryTotal = (categoryName) => {
    const items = getAssetItems(categoryName);
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  // Handle loan percentage change and update loan amount
  const handleLoanPercentageChange = (category, value) => {
    // Allow empty string for clearing
    if (value === '' || value === null || value === undefined) {
      setLoanPercentages(prev => ({
        ...prev,
        [category]: ''
      }));
      setLoanAmounts(prev => ({
        ...prev,
        [category]: ''
      }));
      return;
    }
    // Only allow valid numbers
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      const percentage = Math.min(100, Math.max(0, numValue));
      setLoanPercentages(prev => ({
        ...prev,
        [category]: percentage
      }));

      // Calculate and set loan amount based on percentage and category total
      const categoryTotal = getCategoryTotal(category);
      if (categoryTotal > 0) {
        const calculatedAmount = (categoryTotal * percentage) / 100;
        setLoanAmounts(prev => ({
          ...prev,
          [category]: calculatedAmount.toFixed(2)
        }));
      } else {
        // Clear loan amount if no total available
        setLoanAmounts(prev => ({
          ...prev,
          [category]: ''
        }));
      }
    }
  };

  // Handle loan amount change and convert to percentage
  const handleLoanAmountChange = (category, amount, total) => {
    // Allow empty string for clearing
    if (amount === '' || amount === null || amount === undefined) {
      setLoanAmounts(prev => ({
        ...prev,
        [category]: ''
      }));
      setLoanPercentages(prev => ({
        ...prev,
        [category]: 0
      }));
      return;
    }

    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && total > 0) {
      // Cap the amount at the total
      const cappedAmount = Math.min(numAmount, total);
      const percentage = (cappedAmount / total) * 100;
      const clampedPercentage = Math.min(100, Math.max(0, percentage));

      setLoanAmounts(prev => ({
        ...prev,
        [category]: numAmount > total ? total.toString() : amount
      }));
      setLoanPercentages(prev => ({
        ...prev,
        [category]: clampedPercentage
      }));
    } else {
      // Invalid input, just update the amount state
      setLoanAmounts(prev => ({
        ...prev,
        [category]: amount
      }));
    }
  };

  // Calculate loan amount from percentage (for display purposes)
  const calculateLoanAmount = (category, total) => {
    const percentage = loanPercentages[category] || 0;
    return (total * percentage) / 100;
  };

  // Get asset items for a category
  const getAssetItems = useCallback((categoryName) => {
    const section = ASSET_SECTIONS[categoryName];
    if (!section) return [];
    const items = [];
    for (let i = section.start; i <= section.end; i++) {
      const desc = formData['Schedule for Assets'][`d${i}`] || '';
      const amount = formData['Schedule for Assets'][`e${i}`] || '';
      if (desc !== '' || amount !== '') {
        items.push({ row: i, description: desc, amount: amount });
      }
    }
    return items;
  }, [formData]);

  // Add asset item to a category
  const addAssetItem = useCallback((categoryName) => {
    const section = ASSET_SECTIONS[categoryName];
    for (let i = section.start; i <= section.end; i++) {
      const desc = formData['Schedule for Assets'][`d${i}`];
      const amount = formData['Schedule for Assets'][`e${i}`];
      if ((desc === '' || desc === undefined) && (amount === '' || amount === undefined || amount === 0)) {
        setFormData(prev => ({
          ...prev,
          'Schedule for Assets': {
            ...prev['Schedule for Assets'],
            [`d${i}`]: 'New Item',
            [`e${i}`]: 0
          }
        }));
        // Track that this category now has items
        setCategoriesWithItems(prev => new Set([...prev, categoryName]));
        return;
      }
    }
    alert('Maximum items reached for this category.');
  }, [formData]);

  // Update asset item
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

  // Remove asset item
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
          if (desc !== '' || (amount !== '' && amount !== 0)) {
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
    setFormData({
      'General Information': {
        'i7': 'Sole Proprietorship',
        'i8': 'John Doe',
        'i9': '9876543210',
        'i10': 'ABC123456',
        'i11': 'DEF789012',
        'i12': 35,
        'i13': 'Male',
        'i14': 'Service Sector (Without stock)',
        'i15': 'IT Consulting Services',
        'i16': '123 Business Street, City - 500001',
        'i17': 'Tech Solutions Pvt Ltd',
        'i18': 'GHI345678',
        'i19': 'Graduate',
        'i20': 'Other MSME',
        'i21': 'OC',
        'i22': 'Urban(Other than Panchayat)'
      },
      'Expected Employment Generation': {
        'i24': 5,
        'i25': 10,
        'i26': 15,
        'j24': 5,  // Auto-calculated: Year 1 employment
        'j25': 15, // Auto-calculated: Year 1 + Year 2 employment
        'j26': 84  // Auto-calculated: Year 1 + Year 2 + Year 3 employment
      },
      'Term Loan Details': {
        'i45': 'Monthly',
        'i46': 5,
        'i47': 'Fixed EMI',
        'i48': 6,
        'h49': 2.0,
        'i51': '2024-25',
        'i52': '2025-04',
        'i53': '2025-04',
        'i56': 1.25
      },
      'Indirect Expenses Increment': {
        'h64': 15.0,
        'h65': 50.0,
        'h66': 50.0,
        'h67': 33.5,
        'h68': 2.0
      },
      'Cost of Project': {},
      'Schedule for Assets': {
        'd122': 'Drilling Machine', 'e122': 1.2,
        'd123': 'Lathe Machine', 'e123': 0.95,
        'd124': 'CNC Machine', 'e124': 3.5,
        'd132': 'Service Pump', 'e132': 0.3,
        'd133': 'Tool Kit Set', 'e133': 0.15,
        'd142': 'Office Block', 'e142': 3.5,
        'd143': 'Warehouse', 'e143': 4.2,
        'd152': 'Industrial Plot', 'e152': 20.0,
        'd155': 'Main Transformer', 'e155': 1.2,
        'd156': 'Wiring and Cabling', 'e156': 0.4,
        'd165': 'Desktop Computers', 'e165': 0.6,
        'd166': 'Printer', 'e166': 0.12,
        'd175': 'Office Desks', 'e175': 0.8,
        'd176': 'Chairs', 'e176': 0.4,
        'd185': 'Delivery Van', 'e185': 12.5,
        'd195': 'Cattle', 'e195': 5.0,
        'd204': 'Other Asset 1', 'e204': 1.0,
        'd214': 'Other Asset Nil 1', 'e214': 2.0,
        'd224': 'Security Deposit', 'e224': 1.5
      },
      'Schedule for Indirect Expenses': {
        'Administrative & Office Expenses': {
          'd239': 'Office rent', 'e239': 5000,
          'd240': 'Electricity and water charges', 'e240': 2000,
          'd241': 'Telephone, mobile & internet expenses', 'e241': 1500,
          'd242': 'Postage and courier charges', 'e242': 500,
          'd243': 'Printing and stationery', 'e243': 1000,
          'd244': 'Office maintenance & repairs', 'e244': 800,
          'd245': 'Petrol, Diesel and Gas Charges', 'e245': 1200,
          'd246': 'Computer maintenance & AMC', 'e246': 600,
          'd247': 'Legal and professional fees', 'e247': 2000,
          'd248': 'Audit fees', 'e248': 1500,
          'd249': 'Consultancy charges', 'e249': 3000,
          'd250': 'License and registration fees', 'e250': 500,
          'd251': 'Bank charges', 'e251': 300,
          'd252': 'Software subscription fees', 'e252': 800,
          'd253': 'Security expenses', 'e253': 400,
          'd254': 'Office cleaning expenses', 'e254': 600,
          'd255': 'Staff welfare expenses', 'e255': 700,
          'd256': 'Conveyance expenses', 'e256': 900,
          'd257': 'Travelling expenses (non-production staff)', 'e257': 1500,
          'd258': 'Meeting & conference expenses', 'e258': 1000,
          'd259': 'Other Administrative & Office Expenses', 'e259': 500
        },
        'Employee Related Expenses': {
          'd261': 'Provident fund and ESI contribution', 'e261': 2500,
          'd262': 'Gratuity and pension', 'e262': 800,
          'd263': 'Staff training and development', 'e263': 500,
          'd264': 'Recruitment expenses', 'e264': 300,
          'd265': 'Employee insurance', 'e265': 400,
          'd266': 'Refreshments & canteen expenses (office staff)', 'e266': 600,
          'd267': 'Other Employee related expenses', 'e267': 200
        },
        'Selling and Distribution Expenses': {
          'd268': 'Advertising & publicity', 'e268': 2000,
          'd269': 'Sales promotion expenses', 'e269': 1500,
          'd270': 'Trade show / exhibition expenses', 'e270': 1000,
          'd271': 'Dealer commission', 'e271': 3000,
          'd272': 'Freight inward', 'e272': 800,
          'd273': 'Freight and forwarding (outward)', 'e273': 1200,
          'd274': 'Packing and delivery expenses', 'e274': 600,
          'd275': 'Customer discounts / rebates', 'e275': 500,
          'd276': 'Warranty & after-sales service expenses', 'e276': 400,
          'd277': 'Bad debts written off', 'e277': 200,
          'd278': 'Business entertainment expenses', 'e278': 800,
          'd279': 'Other Selling and Distribution Expenses', 'e279': 10000
        },
        'General Overheads': {
          'd280': 'Insurance (office, employee, general liability)', 'e280': 1200,
          'd281': 'Repairs & maintenance (non-production)', 'e281': 900,
          'd282': 'Subscription & membership fees', 'e282': 500,
          'd283': 'Vehicle running expenses (admin vehicles)', 'e283': 2000,
          'd284': 'Fuel & maintenance for delivery vehicles', 'e284': 1500,
          'd285': 'Rent, rates, and taxes (non-factory premises)', 'e285': 800,
          'd286': 'AMC (Annual Maintenance Contracts)', 'e286': 600,
          'd287': 'Other General Overhead expenses', 'e287': 12000
        },
        'Miscellaneous Expenses': {
          'd288': 'Donation & charity (if not CSR)', 'e288': 500,
          'd289': 'CSR expenses', 'e289': 300,
          'd290': 'Loss on sale of fixed assets', 'e290': 0,
          'd291': 'Provision for doubtful debts', 'e291': 200,
          'd292': 'Entertainment & hospitality', 'e292': 400,
          'd293': 'Gifts and samples', 'e293': 300,
          'd294': 'Internet domain renewal & web hosting', 'e294': 400,
          'd295': 'Miscellaneous expenses', 'e295': 600
        }
      }
    });
  }, []);

  const renderGeneralInformation = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Status of Concern
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i7']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i7', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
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
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Name of proprietor / Managing Partner / Managing Director
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i8']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i8', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter name"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Mobile Number
          </label>
          <input
            type="tel"
            value={(formData['General Information'] && formData['General Information']['i9']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i9', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter mobile number"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Aadhar Number (Optional)
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i10']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i10', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter Aadhar number"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            PAN of proprietor / Managing Partner / Managing Director (Optional)
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i11']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i11', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter PAN"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Age
          </label>
          <input
            type="number"
            value={(formData['General Information'] && formData['General Information']['i12']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i12', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter age"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Gender
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i13']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i13', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Sector
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i14']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i14', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Sector</option>
            <option value="Manufacturing sector">Manufacturing sector</option>
            <option value="Service Sector (With stock)">Service Sector (With stock)</option>
            <option value="Service Sector (Without stock)">Service sector (Without stock)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Nature of Business
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i15']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i15', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter nature of business"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Address of office/Factory
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i16']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i16', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter address"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Name of firm/Company (Optional)
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i17']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i17', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter firm/company name"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            PAN of firm/Company (Optional)
          </label>
          <input
            type="text"
            value={(formData['General Information'] && formData['General Information']['i18']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i18', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter PAN"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Education Qualification
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i19']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i19', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Education</option>
            <option value="Below 8th">Below 8th</option>
            <option value="Above 8th">Above 8th</option>
            <option value="SSC 10th+2">SSC 10th+2</option>
            <option value="Graduate">Graduate</option>
            <option value="Post Graduate">Post Graduate</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Project covered under which Scheme
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i20']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i20', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Scheme</option>
            <option value="AP IDP 4.0">AP IDP 4.0</option>
            <option value="Industrial park Land Allotment">Industrial park Land Allotment</option>
            <option value="PMEGP">PMEGP</option>
            <option value="Mudra">Mudra</option>
            <option value="Other MSME">Other MSME</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Caste
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i21']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i21', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Caste</option>
            <option value="OC">OC</option>
            <option value="SC">SC</option>
            <option value="ST">ST</option>
            <option value="BC">BC</option>
            <option value="Minority">Minority</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Unit location
          </label>
          <select
            value={(formData['General Information'] && formData['General Information']['i22']) || ''}
            onChange={(e) => handleFieldChange('General Information', 'i22', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Location</option>
            <option value="Rural(Panchayat)">Rural(Panchayat)</option>
            <option value="Urban(Other than Panchayat)">Urban(Other than Panchayat)</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderEmploymentGeneration = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Skilled employees
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['i24']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'i24', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter number"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Total cost for skilled employees (in lacs)
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['j24']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'j24', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Semi Skilled Employees
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['i25']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'i25', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter number"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Total cost for semi skilled employees (in lacs)
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['j25']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'j25', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Unskilled Employees
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['i26']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'i26', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter number"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Total cost for unskilled employees (in lacs)
          </label>
          <input
            type="number"
            value={(formData['Expected Employment Generation'] && formData['Expected Employment Generation']['j26']) || ''}
            onChange={(e) => handleFieldChange('Expected Employment Generation', 'j26', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
      </div>
    </div>
  );

  const renderTermLoanDetails = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Installment period
          </label>
          <select
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i45']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i45', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select</option>
            <option value="Monthly">Monthly</option>
            <option value="Quarterly">Quarterly</option>
            <option value="Half yearly">Half yearly</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Term Loan Tenure (years)
          </label>
          <input
            type="number"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i46']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i46', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter tenure in years"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Fixed EMI or Fixed Principal Amount over Loan Term period
          </label>
          <select
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i47']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i47', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select</option>
            <option value="Fixed EMI">Fixed EMI</option>
            <option value="Fixed Principal">Fixed Principal</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Moratorium period (months)
          </label>
          <input
            type="number"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i48']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i48', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter moratorium"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Processing fees rate (%)
          </label>
          <input
            type="number"
            step="0.01"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['h49']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'h49', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter rate"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Loan Financial year
          </label>
          <select
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i51']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i51', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          >
            <option value="">Select Year</option>
            {generateFinancialYearOptions().map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Loan Start Month (Month immediately after Santion Month)
          </label>
          <input
            type="month"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i52']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i52', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Month first sale bill will be generated
          </label>
          <input
            type="month"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i53']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i53', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Average DSCR Ratio required
          </label>
          <input
            type="number"
            step="0.01"
            min="1.75"
            max="5.00"
            value={(formData['Term Loan Details'] && formData['Term Loan Details']['i56']) || ''}
            onChange={(e) => handleFieldChange('Term Loan Details', 'i56', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter ratio"
          />
        </div>
      </div>
    </div>
  );

  const renderFinancialYears = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {['i70', 'i71', 'i72', 'i73', 'i74', 'i75', 'i76', 'i77'].map((fieldId, index) => (
          <div className="space-y-1.5" key={fieldId}>
            <label className="block text-xs font-semibold text-gray-800">
              {index + 1}st Financial Year
            </label>
            <select
              value={formData['Financial Years'][fieldId] || ''}
              onChange={(e) => handleFieldChange('Financial Years', fieldId, e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            >
              <option value="">Select Year</option>
              {generateFinancialYearOptions().map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );

  const renderIndirectExpenses = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Employee Related Expenses (percentage)
          </label>
          <input
            type="number"
            value={(formData['Indirect Expenses Increment'] && formData['Indirect Expenses Increment']['h64']) || ''}
            onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h64', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Administrative & Office Expenses
          </label>
          <input
            type="number"
            value={(formData['Indirect Expenses Increment'] && formData['Indirect Expenses Increment']['h65']) || ''}
            onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h65', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Selling and Distribution Expenses
          </label>
          <input
            type="number"
            value={(formData['Indirect Expenses Increment'] && formData['Indirect Expenses Increment']['h66']) || ''}
            onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h66', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            General Overheads
          </label>
          <input
            type="number"
            value={(formData['Indirect Expenses Increment'] && formData['Indirect Expenses Increment']['h67']) || ''}
            onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h67', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-800">
            Miscellaneous Expenses
          </label>
          <input
            type="number"
            value={(formData['Indirect Expenses Increment'] && formData['Indirect Expenses Increment']['h68']) || ''}
            onChange={(e) => handleFieldChange('Indirect Expenses Increment', 'h68', e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all duration-300 bg-white"
            placeholder="Enter amount"
          />
        </div>
      </div>
    </div>
  );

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

  const renderScheduleForAssets = () => {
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
                        value={loanAmounts[activeCategoryName] || ''}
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
                    <span className="font-bold text-purple-700">
                      ₹{loanAmounts[activeCategoryName] && loanAmounts[activeCategoryName] !== '' 
                        ? parseFloat(loanAmounts[activeCategoryName]).toLocaleString('en-IN', { maximumFractionDigits: 2 })
                        : calculateLoanAmount(activeCategoryName, categoryTotal).toLocaleString('en-IN', { maximumFractionDigits: 2 })
                      } Lakhs
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderScheduleForIndirectExpenses = () => {
    const expenseCategories = {
      'Administrative & Office Expenses': [
        { desc: 'd241', amount: 'e241', defaultDesc: 'Office rent', defaultAmount: 0 },
        { desc: 'd242', amount: 'e242', defaultDesc: 'Electricity and water charges', defaultAmount: 0 },
        { desc: 'd243', amount: 'e243', defaultDesc: 'Telephone, mobile & internet expenses', defaultAmount: 0 },
        { desc: 'd244', amount: 'e244', defaultDesc: 'Postage and courier charges', defaultAmount: 0 },
        { desc: 'd245', amount: 'e245', defaultDesc: 'Printing and stationery', defaultAmount: 0 },
        { desc: 'd246', amount: 'e246', defaultDesc: 'Office maintenance & repairs', defaultAmount: 0 },
        { desc: 'd247', amount: 'e247', defaultDesc: 'Petrol, Diesel and Gas Charges', defaultAmount: 0 },
        { desc: 'd248', amount: 'e248', defaultDesc: 'Computer maintenance & AMC', defaultAmount: 0 },
        { desc: 'd249', amount: 'e249', defaultDesc: 'Legal and professional fees', defaultAmount: 0 },
        { desc: 'd250', amount: 'e250', defaultDesc: 'Audit fees', defaultAmount: 0 },
        { desc: 'd251', amount: 'e251', defaultDesc: 'Consultancy charges', defaultAmount: 0 },
        { desc: 'd252', amount: 'e252', defaultDesc: 'License and registration fees', defaultAmount: 0 },
        { desc: 'd253', amount: 'e253', defaultDesc: 'Bank charges', defaultAmount: 0 },
        { desc: 'd254', amount: 'e254', defaultDesc: 'Software subscription fees', defaultAmount: 0 },
        { desc: 'd255', amount: 'e255', defaultDesc: 'Security expenses', defaultAmount: 0 },
        { desc: 'd256', amount: 'e256', defaultDesc: 'Office cleaning expenses', defaultAmount: 0 },
        { desc: 'd257', amount: 'e257', defaultDesc: 'Staff welfare expenses', defaultAmount: 0 },
        { desc: 'd258', amount: 'e258', defaultDesc: 'Conveyance expenses', defaultAmount: 0 },
        { desc: 'd259', amount: 'e259', defaultDesc: 'Travelling expenses (non-production staff)', defaultAmount: 0 },
        { desc: 'd260', amount: 'e260', defaultDesc: 'Meeting & conference expenses', defaultAmount: 0 },
        { desc: 'd261', amount: 'e261', defaultDesc: 'Other Administrative & Office Expenses', defaultAmount: 0 }
      ],
      'Employee Related Expenses': [
        { desc: 'd263', amount: 'e263', defaultDesc: 'Provident fund and ESI contribution', defaultAmount: 0 },
        { desc: 'd264', amount: 'e264', defaultDesc: 'Gratuity and pension', defaultAmount: 0 },
        { desc: 'd265', amount: 'e265', defaultDesc: 'Staff training and development', defaultAmount: 0 },
        { desc: 'd266', amount: 'e266', defaultDesc: 'Recruitment expenses', defaultAmount: 0 },
        { desc: 'd267', amount: 'e267', defaultDesc: 'Employee insurance', defaultAmount: 0 },
        { desc: 'd268', amount: 'e268', defaultDesc: 'Refreshments & canteen expenses (office staff)', defaultAmount: 0 },
        { desc: 'd269', amount: 'e269', defaultDesc: 'Other Employee related expenses', defaultAmount: 0 }
      ],
      'Selling and Distribution Expenses': [
        { desc: 'd270', amount: 'e270', defaultDesc: 'Advertising & publicity', defaultAmount: 0 },
        { desc: 'd271', amount: 'e271', defaultDesc: 'Sales promotion expenses', defaultAmount: 0 },
        { desc: 'd272', amount: 'e272', defaultDesc: 'Trade show / exhibition expenses', defaultAmount: 0 },
        { desc: 'd273', amount: 'e273', defaultDesc: 'Dealer commission', defaultAmount: 0 },
        { desc: 'd274', amount: 'e274', defaultDesc: 'Freight inward', defaultAmount: 0 },
        { desc: 'd275', amount: 'e275', defaultDesc: 'Freight and forwarding (outward)', defaultAmount: 0 },
        { desc: 'd276', amount: 'e276', defaultDesc: 'Packing and delivery expenses', defaultAmount: 0 },
        { desc: 'd277', amount: 'e277', defaultDesc: 'Customer discounts / rebates', defaultAmount: 0 },
        { desc: 'd278', amount: 'e278', defaultDesc: 'Warranty & after-sales service expenses', defaultAmount: 0 },
        { desc: 'd279', amount: 'e279', defaultDesc: 'Bad debts written off', defaultAmount: 0 },
        { desc: 'd280', amount: 'e280', defaultDesc: 'Business entertainment expenses', defaultAmount: 0 },
        { desc: 'd281', amount: 'e281', defaultDesc: 'Other Selling and Distribution Expenses', defaultAmount: 8000 }
      ],
      'General Overheads': [
        { desc: 'd282', amount: 'e282', defaultDesc: 'Insurance (office, employee, general liability)', defaultAmount: 0 },
        { desc: 'd283', amount: 'e283', defaultDesc: 'Repairs & maintenance (non-production)', defaultAmount: 0 },
        { desc: 'd284', amount: 'e284', defaultDesc: 'Subscription & membership fees', defaultAmount: 0 },
        { desc: 'd285', amount: 'e285', defaultDesc: 'Vehicle running expenses (admin vehicles)', defaultAmount: 0 },
        { desc: 'd286', amount: 'e286', defaultDesc: 'Fuel & maintenance for delivery vehicles', defaultAmount: 0 },
        { desc: 'd287', amount: 'e287', defaultDesc: 'Rent, rates, and taxes (non-factory premises)', defaultAmount: 0 },
        { desc: 'd288', amount: 'e288', defaultDesc: 'AMC (Annual Maintenance Contracts)', defaultAmount: 0 },
        { desc: 'd289', amount: 'e289', defaultDesc: 'Other General Overhead expenses', defaultAmount: 10000 }
      ],
      'Miscellaneous Expenses': [
        { desc: 'd290', amount: 'e290', defaultDesc: 'Donation & charity (if not CSR)', defaultAmount: 0 },
        { desc: 'd291', amount: 'e291', defaultDesc: 'CSR expenses', defaultAmount: 0 },
        { desc: 'd292', amount: 'e292', defaultDesc: 'Loss on sale of fixed assets', defaultAmount: 0 },
        { desc: 'd293', amount: 'e293', defaultDesc: 'Provision for doubtful debts', defaultAmount: 0 },
        { desc: 'd294', amount: 'e294', defaultDesc: 'Entertainment & hospitality', defaultAmount: 0 },
        { desc: 'd295', amount: 'e295', defaultDesc: 'Gifts and samples', defaultAmount: 0 },
        { desc: 'd296', amount: 'e296', defaultDesc: 'Internet domain renewal & web hosting', defaultAmount: 0 },
        { desc: 'd297', amount: 'e297', defaultDesc: 'Miscellaneous expenses', defaultAmount: 0 }
      ]
    };

    return (
      <div className="space-y-6">
        {Object.keys(expenseCategories).map(category => (
          <div key={category} className="border rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-4">{category}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-64 overflow-y-auto">
              {expenseCategories[category].map(({ desc, amount, defaultDesc, defaultAmount }) => (
                <div key={desc} className="flex gap-4 p-2 border rounded">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={formData['Schedule for Indirect Expenses'][category]?.[desc] || defaultDesc}
                      onChange={(e) => handleExpenseChange(category, desc, e.target.value)}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Expense description"
                    />
                  </div>
                  <div className="w-24">
                    <input
                      type="number"
                      value={formData['Schedule for Indirect Expenses'][category]?.[amount] || defaultAmount}
                      onChange={(e) => handleExpenseChange(category, amount, e.target.value)}
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="Amount (in rupees)"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderGeneralInformation();
      case 1: return renderEmploymentGeneration();
      case 2: return renderTermLoanDetails();
      case 3: return renderIndirectExpenses();
      case 4: return renderScheduleForAssets();
      case 5: return renderScheduleForIndirectExpenses();
      default: return null;
    }
  };

  const handleNext = () => {
    if (canProceed && currentStep < sections.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Transform formData to backend expected format
    const extractCellData = (obj, result = {}) => {
      for (const [key, value] of Object.entries(obj)) {
        // Check if key is a cell reference (like i7, d118, e118, etc.)
        if (/^[a-z]+\d+$/i.test(key)) {
          result[key] = value;
        } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
          // Recursively extract from nested objects
          extractCellData(value, result);
        }
      }
      return result;
    };

    let excelData = extractCellData(formData);

    // Convert month inputs to mmm-yy format (e.g., Apr-25, May-25)
    if (excelData['i52'] && excelData['i52'].includes('-')) {
      const [year, month] = excelData['i52'].split('-');
      const date = new Date(year, month - 1, 1);
      const monthName = date.toLocaleString('en-US', { month: 'short' });
      excelData['i52'] = `${monthName}-${year.slice(-2)}`;
    }
    if (excelData['i53'] && excelData['i53'].includes('-')) {
      const [year, month] = excelData['i53'].split('-');
      const date = new Date(year, month - 1, 1);
      const monthName = date.toLocaleString('en-US', { month: 'short' });
      excelData['i53'] = `${monthName}-${year.slice(-2)}`;
    }

    // Build loan percentages mapping for Excel cells K28-K39
    const loanPercentageCells = {};
    Object.entries(ASSET_SECTIONS).forEach(([categoryName, config]) => {
      if (config.loanCell) {
        loanPercentageCells[config.loanCell] = loanPercentages[categoryName] || 0;
      }
    });
    
    // Send in backend expected format with loan percentages and amounts
    onSubmit({ 
      excelData,
      'Asset Loan Percentages': loanPercentages,
      'Loan Percentage Cells': loanPercentageCells
    });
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
          <p className="text-gray-600 text-sm">Service Sector (Without Stock)</p>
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

export default FRTermLoanForm;