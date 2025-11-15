import React, { useState, useEffect, useCallback } from 'react';

// Generate financial year options
const generateFinancialYearOptions = () => {
  const options = [];
  for (let start = 2024; start <= 2033; start++) {
    options.push(`${start} - ${start + 1}`);
  }
  return options;
};

// Form configuration
const sections = [
  {
    key: 'general',
    title: 'General Information',
    fields: [
      { id: 'i4', label: 'Name of Firm', type: 'text', required: true, note: 'Enter your company/firm name (e.g., MEDICAID LABS LLP)' },
      { id: 'i5', label: 'Status of Concern *', type: 'select', options: ['Soleproprietorship', 'Partnership', 'LLP', 'Company'], required: true, note: 'Select the legal status of your concern' },
      { id: 'i6', label: 'Proprietor / MP / MD Name', type: 'text', required: true, note: 'Enter the name of the owner/managing partner/managing director' },
      { id: 'i7', label: 'Firm Address', type: 'textarea', required: true, note: 'Enter complete business address including city and state' },
      { id: 'i8', label: 'Sector', type: 'select', options: ['Manufacturing sector', 'Service sector (with stock)', 'Trading sector'], required: true, note: 'Select your primary business sector' },
      { id: 'i9', label: 'Nature of Business', type: 'text', required: true, note: 'Describe your business activity (e.g., Trading in Pharmaceutical products)' }
    ]
  },
  {
    key: 'finance',
    title: 'Means of Finance',
    fields: [
      { id: 'i11', label: 'Do you have working capital limit at present?', type: 'select', options: ['Yes', 'No'], required: true, note: 'Select if you currently have an existing working capital loan' },
      { id: 'i12', label: 'Working Capital Loan Requirement (₹)', type: 'number', min: 0, note: 'Enter loan amount in rupees (e.g., 10000000 for ₹1 crore)' },
      { id: 'h13', label: 'Working Capital Loan Interest (Annual %)', type: 'number', min: 0, max: 100, step: 0.01, note: 'Enter annual interest rate as percentage (e.g., 12 for 12% per annum)' },
      { id: 'h14', label: 'Processing Fees (Including GST) (₹)', type: 'number', min: 0, note: 'Enter processing fee amount (typically 1-2% of loan amount)' },
      { id: 'h15', label: 'Working Capital (% of Turnover)', type: 'number', min: 0, max: 100, step: 0.01, note: 'Enter working capital as percentage of annual turnover (e.g., 20 for 20%)' }
    ]
  },
  {
    key: 'years',
    title: 'Financial Years',
    fields: [
      { id: 'i17', label: '1st Financial Year', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select first projection year (can be partial year like Sept to Mar 2025-26)' },
      { id: 'i18', label: '2nd Financial Year', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select second projection year (typically a full 12-month year)' },
      { id: 'i19', label: '3rd Financial Year', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select third projection year' },
      { id: 'i20', label: '4th Financial Year', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select fourth projection year' },
      { id: 'i21', label: '5th Financial Year', type: 'select', options: generateFinancialYearOptions(), required: true, note: 'Select fifth projection year' }
    ]
  },
  {
    key: 'salaries',
    title: 'Salaries & Wages',
    fields: [
      { id: 'i23', label: 'Skilled', type: 'number', min: 0, note: 'Enter total number of skilled employees (e.g., 20)' },
      { id: 'j23', label: 'Skilled Salary per Month (₹)', type: 'number', min: 0, note: 'Enter salary per skilled employee per month (e.g., 15000)' },
      { id: 'i24', label: 'Unskilled', type: 'number', min: 0, note: 'Enter total number of unskilled employees (e.g., 20)' },
      { id: 'j24', label: 'Unskilled Salary per Month (₹)', type: 'number', min: 0, note: 'Enter salary per unskilled employee per month (e.g., 8000)' },
      { id: 'i25', label: 'Semi Skilled', type: 'number', min: 0, note: 'Enter total number of semi-skilled employees (e.g., 20)' },
      { id: 'j25', label: 'Semi Skilled Salary per Month (₹)', type: 'number', min: 0, note: 'Enter salary per semi-skilled employee per month (e.g., 10000)' }
    ]
  },
  {
    key: 'assumptions',
    title: 'Assumptions',
    fields: [
      { id: 'h28', label: 'Salaries Increment (Multiplier)', type: 'number', min: 1, step: 0.01, note: 'Enter as multiplier (e.g., 1.05 for 5% annual salary increase)' },
      { id: 'i29', label: 'Rent per Month (₹)', type: 'number', min: 0, note: 'Enter monthly rent amount (e.g., 10000 for ₹10,000/month)' },
      { id: 'h30', label: 'Rental Increment (Multiplier)', type: 'number', min: 1, step: 0.01, note: 'Enter as multiplier (e.g., 1.05 for 5% annual rent increase)' },
      { id: 'i31', label: 'Power Charges per Month (₹)', type: 'number', min: 0, note: 'Enter monthly electricity cost (e.g., 7500 for ₹7,500/month)' },
      { id: 'h32', label: 'Power Charges Increment (Multiplier)', type: 'number', min: 1, step: 0.01, note: 'Enter as multiplier (e.g., 1.05 for 5% annual increase)' },
      { id: 'h33', label: 'Sales Growth (Multiplier)', type: 'number', min: 1, step: 0.01, note: 'Enter as multiplier (e.g., 1.05 for 5% annual sales growth)' },
      { id: 'i34', label: 'No of Months Interest Paid in First Year', type: 'number', min: 1, max: 12, note: 'Enter number of months for first year (e.g., 7 for Sept-Mar, 12 for full year)' },
      { id: 'i35', label: 'No of Months Turnover Done in First Year', type: 'number', min: 1, max: 12, note: 'Enter number of operational months in first year (e.g., 7 for Sept-Mar)' }
    ]
  },
  {
    key: 'fixed',
    title: 'Fixed Assets Schedule',
    categories: [
      { idPrefix: 'R37C2', title: 'Plant and Machinery', itemCount: 10, startIndex: 99, excelField: 'i40' },
      { idPrefix: 'R56C2', title: 'Service Equipment', itemCount: 10, startIndex: 109, excelField: 'i39' },
      { idPrefix: 'R42C2', title: 'Shed, construction, civil works', itemCount: 10, startIndex: 119, excelField: 'i43' },
      { idPrefix: 'R41C2', title: 'Land', itemCount: 3, startIndex: 129, excelField: 'i42' },
      { idPrefix: 'R43C2', title: 'Electrical Items', itemCount: 9, startIndex: 132, excelField: 'i44' },
      { idPrefix: 'R44C2', title: 'Electronics Items', itemCount: 10, startIndex: 141, excelField: 'i45' },
      { idPrefix: 'R37C2', title: 'Furniture and Fittings', itemCount: 10, startIndex: 151, excelField: 'i38' },
      { idPrefix: 'R45C2', title: 'Vehicles', itemCount: 10, startIndex: 161, excelField: 'i46' },
      { idPrefix: 'R46C2', title: 'Live stock', itemCount: 9, startIndex: 171, excelField: 'i47' },
      { idPrefix: 'R47C2', title: 'Other Assets', itemCount: 10, startIndex: 180, excelField: 'i48' },
      { idPrefix: 'R48C2', title: 'Other Assets (Nil Depreciation)', itemCount: 10, startIndex: 190, excelField: 'i49' }
    ]
  }
];

// Fixed Assets mapping configuration
const fixedAssetsMapping = {
  "Plant and Machinery": { headerRow: 99, dataStartRow: 99, maxItems: 10 },
  "Service Equipment": { headerRow: 109, dataStartRow: 109, maxItems: 10 },
  "Shed, construction, civil works": { headerRow: 119, dataStartRow: 119, maxItems: 10 },
  "Land": { headerRow: 129, dataStartRow: 129, maxItems: 3 },
  "Electrical Items": { headerRow: 132, dataStartRow: 132, maxItems: 9 },
  "Electronics Items": { headerRow: 141, dataStartRow: 141, maxItems: 10 },
  "Furniture and Fittings": { headerRow: 151, dataStartRow: 151, maxItems: 10 },
  "Vehicles": { headerRow: 161, dataStartRow: 161, maxItems: 10 },
  "Live stock": { headerRow: 171, dataStartRow: 171, maxItems: 9 },
  "Other Assets": { headerRow: 180, dataStartRow: 180, maxItems: 10 },
  "Other Assets (Nil Depreciation)": { headerRow: 190, dataStartRow: 190, maxItems: 10 }
};

const FRCC1Form = ({ 
  onSubmit, 
  templateId = 'frcc1-financial-form',
  initialData = null,
  isEditMode = false,
  reportId = null,
  isProcessing = false,
  onFormDataChange = null, // Callback to save raw form data for editing
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState(initialData || {
    "General Information": {
      "i4": "MEDICAID LABS LLP",
      "i5": "Soleproprietorship",
      "i6": "N Apuroop",
      "i7": "Autonagar,Vijayawada,Andhrapradesh",
      "i8": "Trading sector",
      "i9": "Trading in Pharmaceutical products"
    },
    "Means of Finance": {
      "i11": "No",
      "i12": 10000000,  // ₹1 crore working capital loan requirement
      "h13": 12,         // 12% annual interest (will be converted to 0.12 in convertToExcelData)
      "h14": 118000,     // ₹1,18,000 processing fees (will be converted to ratio in convertToExcelData)
      "h15": 20          // 20% of turnover as working capital (will be converted to 0.20 in convertToExcelData)
    },
    "Financial Years": {
      "i17": "Sept to Mar 2025-26",
      "i18": "2026-27",
      "i19": "2027-28",
      "i20": "2028-29",
      "i21": "2029-30"
    },
    "Salaries & Wages": {
      'i23': 20, 'j23': 15000, 'i24': 20, 'j24': 8000, 'i25': 20, 'j25': 10000
    },
    "Assumptions": {
      "h28": 1.05,    // Salaries Increment (5% as 1.05 multiplier)
      "i29": 10000,   // Rent per Month (₹10,000)
      "h30": 1.05,    // Rental Increment (5% as 1.05 multiplier)
      "i31": 7500,    // Power Charges per Month (₹7,500)
      "h32": 1.05,    // Power Charges Increment (5% as 1.05 multiplier)
      "h33": 1.05,    // Sales Growth (5% as 1.05 multiplier)
      "i34": 7,       // No of Months Interest Paid in First Year (7 months for Sept-Mar)
      "i35": 7        // No of Months Turnover Done in First Year (7 months for Sept-Mar)
    },
    "Fixed Assets Schedule": {
      "Plant and Machinery": {
        items: [],
        total: 0
      },
      "Service Equipment": {
        items: [],
        total: 0
      },
      "Shed, construction, civil works": {
        items: [],
        total: 0
      },
      "Land": {
        items: [],
        total: 0
      },
      "Electrical Items": {
        items: [],
        total: 0
      },
      "Electronics Items": {
        items: [],
        total: 0
      },
      "Furniture and Fittings": {
        items: [],
        total: 0
      },
      "Vehicles": {
        items: [],
        total: 0
      },
      "Live stock": {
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
  const [showResult, setShowResult] = useState(false);
  const [finalJson, setFinalJson] = useState(null);
  const [activeAssetTab, setActiveAssetTab] = useState(0);

  // Initialize form with initialData if provided
  useEffect(() => {
    if (initialData && isEditMode) {
      console.log('📝 [FRCC1Form] Loading initial data for edit mode:', initialData);
      // Merge initialData with default structure to ensure all sections exist
      setFormData(prev => ({
        "General Information": initialData["General Information"] || {},
        "Means of Finance": initialData["Means of Finance"] || {},
        "Financial Years": initialData["Financial Years"] || {},
        "Salaries & Wages": initialData["Salaries & Wages"] || {
          'i23': 20, 'j23': 15000, 'i24': 20, 'j24': 8000, 'i25': 20, 'j25': 10000
        },
        "Assumptions": initialData["Assumptions"] || {},
        "Financial Assumptions": initialData["Financial Assumptions"] || {
          'R38C2': 8, 'R39C2': 10, 'R40C2': 12, 'R41C2': 14, 'R42C2': 16,
          'R43C2': 28, 'R44C2': 30, 'R45C2': 32, 'R46C2': 34, 'R47C2': 36,
          'R48C2': 15, 'R49C2': 18, 'R50C2': 20, 'R51C2': 22, 'R52C2': 25
        },
        "General Items": initialData["General Items"] || {
          'R55C2': 12, 'R56C2': 1.08, 'R57C2': 8, 'R58C2': 1.5, 'R59C2': 1.12,
          'R60C2': 60, 'R61C2': 2, 'R62C2': 10, 'R63C2': 5, 'R64C2': 85,
          'R65C2': 1.5, 'R66C2': 1.08
        },
        "Fixed Assets Schedule": initialData["Fixed Assets Schedule"] || {
          "Plant and Machinery": {
            items: [],
            total: 0
          },
          "Service Equipment": {
            items: [],
            total: 0
          },
          "Shed, construction, civil works": {
            items: [],
            total: 0
          },
          "Land": {
            items: [],
            total: 0
          },
          "Electrical Items": {
            items: [],
            total: 0
          },
          "Electronics Items": {
            items: [],
            total: 0
          },
          "Furniture and Fittings": {
            items: [],
            total: 0
          },
          "Vehicles": {
            items: [],
            total: 0
          },
          "Live stock": {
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
        },
        // Also preserve any root-level fields (like d53, e53, etc.)
        ...initialData
      }));
    }
  }, [initialData, isEditMode]);

  // Calculate total salaries
  const calculateSalaryTotal = useCallback((data) => {
    const skilled = (data['R21C2_W'] || 0) * (data['R21C2_S'] || 0);
    const semiSkilled = (data['R23C2_W'] || 0) * (data['R23C2_S'] || 0);
    const unskilled = (data['R22C2_W'] || 0) * (data['R22C2_S'] || 0);
    return skilled + semiSkilled + unskilled;
  }, []);

  // Update field value
  const updateField = useCallback((sectionTitle, fieldId, value) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [sectionTitle]: {
          ...prev[sectionTitle],
          [fieldId]: value
        }
      };

      // Auto-calculate salary total if in Salaries & Wages section
      if (sectionTitle === "Salaries & Wages") {
        newData["Salaries & Wages"]['R25C2'] = calculateSalaryTotal(newData["Salaries & Wages"]);
      }

      return newData;
    });
  }, [calculateSalaryTotal]);

  // Fill test data function
  const fillTestData = useCallback(() => {
    setFormData({
      "General Information": {
        "i4": "MEDICAID LABS LLP",
        "i5": "Soleproprietorship",
        "i6": "N Apuroop",
        "i7": "Autonagar,Vijayawada,Andhrapradesh",
        "i8": "Trading sector",
        "i9": "Trading in Pharmaceutical products"
      },
      "Means of Finance": {
        "i11": "No",
        "i12": 10000000,
        "h13": 12,
        "h14": 118000,
        "h15": 20
      },
      "Financial Years": {
        "i17": "Sept to Mar 2025-26",
        "i18": "2026-27",
        "i19": "2027-28",
        "i20": "2028-29",
        "i21": "2029-30"
      },
      "Salaries & Wages": {
        'i23': 20, 'j23': 15000, 'i24': 20, 'j24': 8000, 'i25': 20, 'j25': 10000
      },
      "Assumptions": {
        "h28": 1.05,
        "i29": 10000,
        "h30": 1.05,
        "i31": 7500,
        "h32": 1.05,
        "h33": 1.05,
        "i34": 7,
        "i35": 7
      },
      "Fixed Assets Schedule": {
        "Plant and Machinery": {
          items: [
            { description: "Machinery", amount: 500000 },
            { description: "Drilling Machine", amount: 120000 },
            { description: "Lathe Machine", amount: 95000 },
            { description: "CNC Machine", amount: 350000 },
            { description: "Hydraulic Press", amount: 175000 },
            { description: "Cutting Machine", amount: 80000 },
            { description: "Welding Machine", amount: 60000 },
            { description: "Air Compressor", amount: 50000 },
            { description: "Milling Machine", amount: 110000 },
            { description: "Packaging Line", amount: 200000 }
          ],
          total: 1730000
        },
        "Service Equipment": {
          items: [
            { description: "Compressor Unit", amount: 45000 },
            { description: "Service Pump", amount: 30000 },
            { description: "Tool Kit Set", amount: 15000 },
            { description: "Pressure Washer", amount: 25000 },
            { description: "Vacuum Cleaner", amount: 12000 },
            { description: "Diagnostic Tool", amount: 40000 },
            { description: "Maintenance Bench", amount: 22000 },
            { description: "Lifting Jack", amount: 35000 },
            { description: "Air Blower", amount: 8000 },
            { description: "Grease Pump", amount: 10000 }
          ],
          total: 242000
        },
        "Shed, construction, civil works": {
          items: [
            { description: "Main Factory Shed", amount: 850000 },
            { description: "Office Block", amount: 350000 },
            { description: "Warehouse", amount: 420000 },
            { description: "Compound Wall", amount: 125000 },
            { description: "Water Drainage", amount: 75000 },
            { description: "Security Cabin", amount: 55000 },
            { description: "Road Pavement", amount: 95000 },
            { description: "Painting and Flooring", amount: 65000 },
            { description: "Roof Structure", amount: 140000 },
            { description: "Restroom Construction", amount: 40000 }
          ],
          total: 2200000
        },
        "Land": {
          items: [
            { description: "Industrial Plot", amount: 2000000 },
            { description: "Parking Area", amount: 150000 },
            { description: "Boundary Wall", amount: 80000 }
          ],
          total: 2230000
        },
        "Electrical Items": {
          items: [
            { description: "Main Transformer", amount: 120000 },
            { description: "Wiring and Cabling", amount: 40000 },
            { description: "Control Panel", amount: 55000 },
            { description: "UPS System", amount: 35000 },
            { description: "Inverter", amount: 25000 },
            { description: "Switchboards", amount: 18000 },
            { description: "LED Lighting System", amount: 30000 },
            { description: "CCTV Wiring", amount: 10000 },
            { description: "Generator", amount: 90000 }
          ],
          total: 425000
        },
        "Electronics Items": {
          items: [
            { description: "Desktop Computers", amount: 60000 },
            { description: "Printer", amount: 12000 },
            { description: "Scanner", amount: 8000 },
            { description: "Router and Modem", amount: 7000 },
            { description: "Smart TV", amount: 35000 },
            { description: "CCTV Camera", amount: 15000 },
            { description: "Projector", amount: 25000 },
            { description: "Server System", amount: 90000 },
            { description: "Tablets", amount: 18000 },
            { description: "Wireless Devices", amount: 10000 }
          ],
          total: 280000
        },
        "Furniture and Fittings": {
          items: [
            { description: "Office Chairs", amount: 12000 },
            { description: "Executive Desk", amount: 18000 },
            { description: "Conference Table", amount: 25000 },
            { description: "Storage Cabinets", amount: 10000 },
            { description: "Display Units", amount: 15000 },
            { description: "Partitions", amount: 9000 },
            { description: "Reception Desk", amount: 18000 },
            { description: "Visitor Sofa", amount: 20000 },
            { description: "Cupboards", amount: 8000 },
            { description: "Book Shelf", amount: 7000 }
          ],
          total: 160000
        },
        "Vehicles": {
          items: [
            { description: "Company Car", amount: 600000 },
            { description: "Delivery Van", amount: 850000 },
            { description: "Forklift", amount: 300000 },
            { description: "Pickup Truck", amount: 450000 },
            { description: "Bike", amount: 90000 },
            { description: "Tractor", amount: 275000 },
            { description: "Mini Truck", amount: 350000 },
            { description: "Auto Loader", amount: 180000 },
            { description: "Electric Vehicle", amount: 400000 },
            { description: "Spare Van", amount: 250000 }
          ],
          total: 3345000
        },
        "Live stock": {
          items: [
            { description: "Cows", amount: 40000 },
            { description: "Goats", amount: 15000 },
            { description: "Sheep", amount: 12000 },
            { description: "Buffaloes", amount: 60000 },
            { description: "Horses", amount: 80000 },
            { description: "Pigs", amount: 10000 },
            { description: "Chickens", amount: 5000 },
            { description: "Fish Stock", amount: 7000 },
            { description: "Beehives", amount: 3000 }
          ],
          total: 232000
        },
        "Other Assets": {
          items: [
            { description: "Air Conditioner", amount: 35000 },
            { description: "Water Cooler", amount: 12000 },
            { description: "Inverter Battery", amount: 10000 },
            { description: "Time Attendance Machine", amount: 7000 },
            { description: "Fire Extinguisher", amount: 5000 },
            { description: "Projector", amount: 20000 },
            { description: "Printer", amount: 9000 },
            { description: "Router", amount: 4000 },
            { description: "Speaker System", amount: 6000 },
            { description: "Heater", amount: 3000 }
          ],
          total: 120000
        },
        "Other Assets (Nil Depreciation)": {
          items: [
            { description: "Software License", amount: 25000 },
            { description: "Patent Rights", amount: 15000 },
            { description: "Trademark Registration", amount: 10000 },
            { description: "Copyrights", amount: 12000 },
            { description: "Brand Value", amount: 30000 },
            { description: "Franchise Rights", amount: 20000 },
            { description: "Goodwill", amount: 40000 },
            { description: "Insurance Deposit", amount: 5000 },
            { description: "Deferred Tax Asset", amount: 8000 },
            { description: "Security Deposit", amount: 15000 }
          ],
          total: 180000
        }
      }
    });
  }, []);

  // Update fixed asset item
  const updateFixedAsset = useCallback((categoryTitle, itemIndex, field, value, startIndex) => {
    setFormData(prev => {
      const newData = { ...prev };
      
      if (!newData["Fixed Assets Schedule"][categoryTitle]) {
        newData["Fixed Assets Schedule"][categoryTitle] = { items: [], total: 0 };
      }
      
      // Ensure items array has enough elements
      while (newData["Fixed Assets Schedule"][categoryTitle].items.length <= itemIndex) {
        newData["Fixed Assets Schedule"][categoryTitle].items.push({ description: '', amount: 0 });
      }
      
      // Update the specific item
      const item = newData["Fixed Assets Schedule"][categoryTitle].items[itemIndex];
      item[field] = value;
      item.descriptionField = `d${startIndex + itemIndex}`;
      item.amountField = `e${startIndex + itemIndex}`;
      
      // Also add to root level with d53/e53 format
      newData[`d${startIndex + itemIndex}`] = item.description || '';
      newData[`e${startIndex + itemIndex}`] = item.amount || 0;
      
      // Calculate category total
      let categoryTotal = 0;
      newData["Fixed Assets Schedule"][categoryTitle].items.forEach(item => {
        categoryTotal += item.amount || 0;
      });
      newData["Fixed Assets Schedule"][categoryTitle].total = categoryTotal;
      
      // Get excel field from category config
      const category = sections.find(s => s.key === 'fixed')?.categories.find(c => c.title === categoryTitle);
      if (category) {
        newData[category.excelField] = categoryTotal;
      }
      
      return newData;
    });
  }, []);

  // Convert form data to Excel cell format (matching complete-form-data.js exactly)
  const convertToExcelData = useCallback(() => {
    const excelData = {
      // General Information (Rows 4-8) - CORRECTED mappings
      i4: { label: "Name of Firm", value: formData["General Information"]["i4"] || "MEDICAID LABS LLP" },
      i5: { label: "Status of Concern", value: formData["General Information"]["i5"] || "Soleproprietorship" }, // Status of Concern
      i6: { label: "Proprietor / MP / MD Name", value: formData["General Information"]["i6"] || "N Apuroop" },
      i7: { label: "Firm address", value: formData["General Information"]["i7"] || "Autonagar,Vijayawada,Andhrapradesh" },
      i8: { label: "Sector", value: formData["General Information"]["i8"] || "Trading Sector" },
      i9: { label: "Nature of Business", value: formData["General Information"]["i9"] || "Trading in Pharmaceutical products" },

      // Means of Finance (Rows 10-15) - FIXED: Send values to H column, let formulas calculate I column
      i11: { label: "Do you have working capital limit at present ?", value: formData["Means of Finance"]["i11"] || "No" },
      i12: { label: "Working capital Loan requirement", value: formData["Means of Finance"]["i12"] || 10000000 },
      h13: { label: "Working capital loan interest", value: formData["Means of Finance"]["h13"] || 12 },
      // i13 has formula =H13*1/100 - DON'T OVERWRITE!
      h14: { label: "processing fees (Including GST)", value: (((formData["Means of Finance"]["h14"] || 59000) / 1.18) / (formData["Means of Finance"]["i12"] || 10000000)) * 100 },
      // i14 has formula =(H14+H14*18/100)*1/100 - DON'T OVERWRITE!
      h15: { label: "Working capital (% of Turnover)", value: formData["Means of Finance"]["h15"] || 20 },
      // i15 has formula =H15*1/100 - DON'T OVERWRITE!

      // Financial Years (Rows 16-20) - CORRECTED mappings
      i17: { label: "1st Financial year", value: formData["Financial Years"]["i17"] || "Sept to Mar 2025-26" },
      i18: { label: "2nd financial year", value: formData["Financial Years"]["i18"] || "2026-27" },
      i19: { label: "3rd financial year", value: formData["Financial Years"]["i19"] || "2027-28" },
      i20: { label: "4th financial year", value: formData["Financial Years"]["i20"] || "2028-29" },
      i21: { label: "5th financial year", value: formData["Financial Years"]["i21"] || "2029-30" },

      // Salaries and Wages (Rows 22-24) - CORRECTED mappings
      i23: { label: "Skilled", value: formData["Salaries & Wages"]["i23"] || 20 },
      j23: { label: "Skilled Salary per Month", value: formData["Salaries & Wages"]["j23"] || 15000 },
      i24: { label: "Unskilled", value: formData["Salaries & Wages"]["i24"] || 20 },
      j24: { label: "Unskilled Salary per Month", value: formData["Salaries & Wages"]["j24"] || 8000 },
      i25: { label: "Semi Skilled", value: formData["Salaries & Wages"]["i25"] || 20 },
      j25: { label: "Semi Skilled Salary per Month", value: formData["Salaries & Wages"]["j25"] || 10000 },

      // Assumptions (Rows 27-36) - FIXED: Convert multipliers to percentages for H column
      // i27 has formula =I25*J25+I24*J24+I23*J23 - DON'T OVERWRITE!
      h28: { label: "Salaries Increment", value: ((formData["Assumptions"]["h28"] || 1.05) - 1) * 100 },
      // i28 has formula =1+1*H28/100 - DON'T OVERWRITE!
      i29: { label: "Rent per month", value: formData["Assumptions"]["i29"] || 10000 },
      h30: { label: "Rental increment", value: ((formData["Assumptions"]["h30"] || 1.05) - 1) * 100 },
      // i30 has formula =1+1*H30*1/100 - DON'T OVERWRITE!
      i31: { label: "Power charges per month", value: formData["Assumptions"]["i31"] || 7500 },
      h32: { label: "Power charges increament(previous year)", value: ((formData["Assumptions"]["h32"] || 1.05) - 1) * 100 },
      // i32 has formula =1+1*H32*1/100 - DON'T OVERWRITE!
      h33: { label: "Sales growth(of previous year)", value: ((formData["Assumptions"]["h33"] || 1.05) - 1) * 100 },
      // i33 has formula =1+1*H33*1/100 - DON'T OVERWRITE!
      i34: { label: "No of Months Interest will be paid in first year", value: formData["Assumptions"]["i34"] || 7 },
      i35: { label: "No of Months Turnover will be done in first year", value: formData["Assumptions"]["i35"] || 7 }
    };

    // Add Fixed Assets Schedule mappings
    Object.keys(fixedAssetsMapping).forEach(categoryTitle => {
      const mapping = fixedAssetsMapping[categoryTitle];
      const categoryData = formData["Fixed Assets Schedule"][categoryTitle];
      
      if (categoryData && categoryData.items) {
        categoryData.items.forEach((item, index) => {
          if (index < mapping.maxItems) {
            const row = mapping.dataStartRow + index;
            excelData[`d${row}`] = { label: `${categoryTitle} - Item ${index + 1} Description`, value: item.description || '' };
            excelData[`e${row}`] = { label: `${categoryTitle} - Item ${index + 1} Amount`, value: item.amount || 0 };
          }
        });
      }
    });

    return excelData;
  }, [formData]);

  // Handle form submission
  const handleSubmit = useCallback(() => {
    const excelData = convertToExcelData();

    // Structure data to match the working payload format exactly
    const submissionData = {
      formData: {
        excelData: excelData,
        additionalData: {
          formType: 'FRCC1 Complete Financial Form',
          timestamp: new Date().toISOString(),
          "Fixed Assets Schedule": formData["Fixed Assets Schedule"]
        }
      }
    };

    // Save raw form data for editing if callback provided
    if (onFormDataChange) {
      console.log('💾 [FRCC1Form] Saving raw formData for future editing:', formData);
      onFormDataChange(formData);
    }

    // Call parent onSubmit if provided - this is for GeneratePage integration
    if (onSubmit) {
      onSubmit(submissionData);
    } else {
      // Fallback for standalone use
      setFinalJson(submissionData);
      setShowResult(true);
    }
  }, [formData, convertToExcelData, onSubmit, onFormDataChange]);

  // Copy JSON to clipboard
  const copyToClipboard = useCallback(() => {
    if (finalJson) {
      navigator.clipboard.writeText(JSON.stringify(finalJson, null, 2))
        .then(() => alert('JSON copied to clipboard!'))
        .catch(err => console.error('Failed to copy:', err));
    }
  }, [finalJson]);

  // Navigation
  const goToStep = (index) => {
    if (index >= 0 && index < sections.length) {
      setCurrentStep(index);
    }
  };

  const currentSection = sections[currentStep];
  const progress = ((currentStep + 1) / sections.length) * 100;

  if (showResult) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">✅ Form Submitted Successfully</h1>
        <div className="text-gray-600 mb-6">Your data has been collected in JSON format below:</div>
        <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 overflow-auto max-h-96 text-sm font-mono">
          {JSON.stringify(finalJson, null, 2)}
        </div>
        <div className="flex justify-between mt-6">
          <button 
            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors" 
            onClick={() => setShowResult(false)}
          >
            ← Back to Form
          </button>
          <button 
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors" 
            onClick={copyToClipboard}
          >
            📋 Copy JSON
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Financial Data Collection Form</h1>
      <div className="text-gray-600 mb-6">Complete each section step by step. All data will be collected in JSON format for easy processing.</div>

      <div className="text-center mb-6">
        <button 
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm" 
          onClick={fillTestData}
        >
          🧪 Fill Test Data
        </button>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div className="bg-blue-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {sections.map((section, index) => (
          <div
            key={section.key}
            className={`px-3 py-2 rounded cursor-pointer text-sm transition-colors ${
              index === currentStep 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            onClick={() => goToStep(index)}
          >
            {index + 1}. {section.title}
          </div>
        ))}
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-700 mb-6 border-b-2 border-blue-500 pb-2">{currentSection.title}</h2>
        
        {currentSection.key === 'fixed' ? (
          <FixedAssetsSection
            categories={currentSection.categories}
            data={formData["Fixed Assets Schedule"]}
            onUpdate={updateFixedAsset}
            activeTab={activeAssetTab}
            setActiveTab={setActiveAssetTab}
          />
        ) : (
          <RegularFieldsSection
            section={currentSection}
            data={formData[currentSection.title]}
            onUpdate={updateField}
          />
        )}
      </div>

      <div className="flex justify-between items-center">
        <button 
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
          onClick={() => goToStep(currentStep - 1)}
          disabled={currentStep === 0}
        >
          ← Previous
        </button>
        <button 
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" 
          onClick={() => goToStep(currentStep + 1)}
          disabled={currentStep === sections.length - 1}
        >
          Next →
        </button>
        <button 
          className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed" 
          onClick={handleSubmit}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              {isEditMode ? 'Updating Report...' : 'Submitting...'}
            </>
          ) : (
            isEditMode ? 'Save & Update Report' : 'Submit All Data'
          )}
        </button>
      </div>
    </div>
  );
};

// Regular fields section component
const RegularFieldsSection = ({ section, data = {}, onUpdate }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {section.fields.map(field => (
        <div key={field.id} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          {field.type === 'select' ? (
            <select
              value={data[field.id] || ''}
              onChange={(e) => onUpdate(section.title, field.id, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select...</option>
              {field.options.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              value={data[field.id] || ''}
              onChange={(e) => onUpdate(section.title, field.id, e.target.value)}
              placeholder={field.label}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          ) : field.type === 'computed' ? (
            <div className="px-3 py-2 bg-gray-100 rounded-md border text-gray-700 font-medium">
              {field.label}: ₹{data[field.id]?.toLocaleString('en-IN') || 0}
            </div>
          ) : (
            <input
              type={field.type}
              value={data[field.id] || ''}
              onChange={(e) => onUpdate(section.title, field.id, field.type === 'number' ? Number(e.target.value) || 0 : e.target.value)}
              placeholder={field.label}
              min={field.min}
              max={field.max}
              step={field.step}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          )}
          {field.note && (
            <p className="text-xs text-gray-500 italic mt-1">
              💡 {field.note}
            </p>
          )}
        </div>
      ))}
    </div>
  );
};

// Salaries section component
const SalariesSection = ({ data = {}, onUpdate, total = 0 }) => {
  const categories = [
    { label: 'Skilled', workerField: 'R21C2_W', salaryField: 'R21C2_S' },
    { label: 'Semi Skilled', workerField: 'R23C2_W', salaryField: 'R23C2_S' },
    { label: 'Unskilled', workerField: 'R22C2_W', salaryField: 'R22C2_S' }
  ];

  return (
    <>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="font-semibold text-gray-700 bg-gray-100 p-3 rounded">Category</div>
        <div className="font-semibold text-gray-700 bg-gray-100 p-3 rounded">Number of Workers</div>
        <div className="font-semibold text-gray-700 bg-gray-100 p-3 rounded">Salary per Worker (₹/month)</div>
        
        {categories.map(cat => (
          <React.Fragment key={cat.label}>
            <div className="font-medium text-gray-700 p-3 border rounded">{cat.label}</div>
            <input
              type="number"
              min="0"
              value={data[cat.workerField] || ''}
              onChange={(e) => onUpdate("Salaries & Wages", cat.workerField, Number(e.target.value) || 0)}
              placeholder="Number of workers"
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <input
              type="number"
              min="0"
              value={data[cat.salaryField] || ''}
              onChange={(e) => onUpdate("Salaries & Wages", cat.salaryField, Number(e.target.value) || 0)}
              placeholder="Salary per worker"
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </React.Fragment>
        ))}
      </div>
      
      <div className="px-4 py-3 bg-green-100 border border-green-300 rounded-lg font-medium text-green-800">
        Total Salaries and Wages per Month: ₹{total.toLocaleString('en-IN')}
      </div>
    </>
  );
};

// Fixed assets section component
const FixedAssetsSection = ({ categories, data = {}, onUpdate, activeTab, setActiveTab }) => {
  const currentCategory = categories[activeTab];
  const categoryData = data[currentCategory.title] || { items: [], total: 0 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b">
        {categories.map((cat, index) => (
          <button
            key={cat.title}
            className={`px-4 py-2 rounded-t-lg transition-colors ${
              index === activeTab 
                ? 'bg-blue-500 text-white border-b-2 border-blue-500' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            onClick={() => setActiveTab(index)}
          >
            {cat.title}
          </button>
        ))}
      </div>
      
      <div className="bg-white border rounded-lg p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-700">{currentCategory.title}</h3>
          <div className="text-lg font-semibold text-green-600">
            Total: ₹{categoryData.total?.toLocaleString('en-IN') || 0}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="font-medium text-gray-700 bg-gray-100 p-2 rounded">Item Description</div>
          <div className="font-medium text-gray-700 bg-gray-100 p-2 rounded">Amount (₹)</div>
        </div>
        
        <div className="space-y-2">
          {Array.from({ length: currentCategory.itemCount }).map((_, index) => {
            const item = categoryData.items[index] || { description: '', amount: 0 };
            return (
              <div key={index} className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder={`Item ${index + 1} description`}
                  value={item.description || ''}
                  onChange={(e) => onUpdate(currentCategory.title, index, 'description', e.target.value, currentCategory.startIndex)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <input
                  type="number"
                  placeholder="Amount ₹"
                  min="0"
                  step="0.01"
                  value={item.amount || ''}
                  onChange={(e) => onUpdate(currentCategory.title, index, 'amount', Number(e.target.value) || 0, currentCategory.startIndex)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FRCC1Form;
