import React, { useState, useEffect } from 'react';
import {
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { Button } from '../common';

const SECTION_CONFIG = [
  {
    id: "firm_constitution",
    title: "1. Constitution of the Firm",
    prompt_ref: "constitution",
    fields: [
      { name: "firm_name", label: "Firm Name", type: "text", required: true },
      { name: "organisation_type", label: "Organization Type", type: "select", options: ["Proprietorship", "Partnership", "Private Limited", "LLP", "Other"] },
      { name: "proprietor_name", label: "Proprietor/Promoter Name", type: "text", required: true },
      { name: "pan_number", label: "PAN Number", type: "text" },
      { name: "aadhar_number", label: "Aadhar Number", type: "text" },
      { name: "caste", label: "Caste/Category", type: "text" },
      { name: "residential_address", label: "Residential Address", type: "textarea" }
    ]
  },
  {
    id: "proprietor_background",
    title: "2. Proprietor's Background",
    prompt_ref: "proprietor_background",
    fields: [
      { name: "education_background", label: "Education Background", type: "text", required: true },
      { name: "experience_details", label: "Experience Details", type: "textarea", required: true, placeholder: "Describe past business experience..." },
      { name: "key_attributes", label: "Key Attributes", type: "textarea", required: true, placeholder: "Key personal and professional attributes..." }
    ]
  },
  {
    id: "partners_education",
    title: "3. Education Background of Each Partner",
    prompt_ref: "partners_education",
    fields: [
      { name: "has_partners", label: "Has Partners?", type: "radio", options: ["Yes", "No"], default: "No" },
      {
        name: "partner_list",
        label: "Partners List",
        type: "group_list",
        dependsOn: { field: "has_partners", value: "Yes" },
        subFields: [
          { name: "partner_name", label: "Partner Name", type: "text" },
          { name: "education_qualification", label: "Education", type: "text" }
        ]
      }
    ]
  },
  {
    id: "product_details",
    title: "4. Details of Product Manufactured / Finished Product",
    prompt_ref: "product_details",
    fields: [
      { name: "product_category", label: "Product Category", type: "text", placeholder: "e.g., Construction Materials, Textiles, etc." },
      { name: "product_list", label: "Key Products List", type: "textarea", placeholder: "List your main products..." },
      { name: "manufacturing_capacity", label: "Manufacturing Capacity (Annual)", type: "text", placeholder: "e.g., 50,000 units per annum" },
      { name: "end_use_applications", label: "End Use / Applications", type: "textarea", placeholder: "How are these products used?" }
    ]
  },
  {
    id: "product_characteristics",
    title: "5. Key Characteristics of Product",
    prompt_ref: "product_characteristics",
    fields: [
      { name: "industry_type", label: "Industry Type", type: "text", placeholder: "e.g., Manufacturing, Service, etc." },
      { name: "raw_materials", label: "Key Raw Materials Used", type: "textarea" }
    ]
  },
  {
    id: "manufacturing_capacity",
    title: "6. Manufacturing Capacity",
    prompt_ref: "manufacturing_capacity",
    fields: [
      {
        name: "product_capacity_list",
        label: "Product Capacities",
        type: "group_list",
        subFields: [
          { name: "product_name", label: "Product Name", type: "text" },
          { name: "capacity", label: "Capacity", type: "text" },
          { name: "unit", label: "Unit", type: "text" }
        ]
      }
    ]
  },
  {
    id: "manufacturing_process_flowchart",
    title: "7. Manufacturing Flowchart",
    prompt_ref: "manufacturing_process_flowchart",
    fields: [
      { name: "machinery_list", label: "Major Machinery List", type: "textarea", placeholder: "List major machinery used..." },
      { name: "processing_steps", label: "Manufacturing Steps", type: "textarea", placeholder: "Briefly describe the process steps..." }
    ]
  },
  {
    id: "swot_analysis",
    title: "8. SWOT Analysis",
    prompt_ref: "swot_analysis",
    fields: [
      { name: "product_or_service_list", label: "Products/Services for SWOT", type: "textarea" },
      { name: "district_and_state", label: "District and State", type: "text", required: true },
      { name: "target_market", label: "Target Market", type: "text", required: true }
    ]
  },
  {
    id: "competitor_overview",
    title: "9. Competitor Overview",
    prompt_ref: "competitor_overview",
    fields: [
      { name: "nearby_towns", label: "Nearby Towns/Industrial Areas", type: "textarea", placeholder: "Relevant nearby towns..." },
      { name: "major_product_categories", label: "Major Product Categories", type: "textarea", placeholder: "Categories for comparison..." }
    ]
  },
  {
    id: "market_trend",
    title: "10. Market Trend",
    prompt_ref: "market_trend",
    fields: [
      { name: "demand_drivers", label: "Demand Drivers", type: "textarea", placeholder: "What drives demand? (Optional)" }
    ]
  },
  {
    id: "statutory_approvals",
    title: "11. Statutory Approvals",
    prompt_ref: "statutory_approvals",
    fields: [
      { name: "manufacturing_activity", label: "Nature of Manufacturing Activity", type: "text" },
      { name: "state", label: "State", type: "text" }
    ]
  },
  {
    id: "marketing_techniques",
    title: "12. Marketing Techniques",
    prompt_ref: "marketing_techniques",
    fields: [
      { name: "has_previous_experience", label: "Previous Experience?", type: "checkbox" },
      { name: "experience_details", label: "Experience Details", type: "textarea", dependsOn: { field: "has_previous_experience", value: true } },
      { name: "has_purchase_orders", label: "Purchase Orders Available?", type: "checkbox" },
      { name: "po_details", label: "PO Details", type: "textarea", dependsOn: { field: "has_purchase_orders", value: true } },
      { name: "has_marketing_team", label: "Has Marketing Team?", type: "checkbox" },
      { name: "other_marketing_methods", label: "Other Methods", type: "textarea" }
    ]
  },
  {
    id: "targeted_customers",
    title: "13. Target Customers",
    prompt_ref: "targeted_customers",
    fields: [
      { name: "target_market_type", label: "Target Market Type", type: "select", options: ["Industrial", "Commercial", "Residential", "Mixed"] }
    ]
  },
  {
    id: "power_requirements",
    title: "14. Power Requirements",
    prompt_ref: "power_requirements",
    fields: [
      { name: "power_load_required", label: "Power Load (in HP/kW)", type: "text" }
    ]
  },
  {
    id: "plant_machinery",
    title: "15. Plant and Machinery",
    prompt_ref: "plant_machinery",
    fields: [
      { name: "machinery_supplier", label: "Machinery Supplier Location/Details", type: "text" },
      { name: "total_machinery_cost", label: "Total Machinery Cost", type: "text" }
    ]
  },
  {
    id: "raw_materials",
    title: "16. Raw Materials",
    prompt_ref: "raw_materials",
    fields: [
      { name: "primary_raw_materials", label: "Primary Raw Materials", type: "textarea" },
      { name: "raw_material_sources", label: "Sourcing details", type: "textarea" }
    ]
  },
  {
    id: "production_capacity",
    title: "17. Production Capacity",
    prompt_ref: "production_capacity",
    fields: [
      { name: "installed_capacity", label: "Installed Capacity", type: "text" },
      { name: "utilized_capacity", label: "Proposed Capacity Utilization", type: "text" }
    ]
  },
  {
    id: "transportation",
    title: "18. Transportation",
    prompt_ref: "transportation",
    fields: [
      { name: "inward_transport", label: "Inward Transportation (Raw Materials)", type: "text" },
      { name: "outward_transport", label: "Outward Transportation (Finished Goods)", type: "text" }
    ]
  },
  {
    id: "manpower",
    title: "19. Manpower",
    prompt_ref: "manpower",
    fields: [
      { name: "total_staff_count", label: "Total Number of Staff/Workers", type: "text" },
      { name: "staff_details_summary", label: "Brief Summary of Manpower", type: "textarea" }
    ]
  },
  {
    id: "land_requirements",
    title: "20. Justification of Land Requirements",
    prompt_ref: "land_requirements",
    fields: [
      { name: "land_area_sqm", label: "Total Land Area (in Sq.Mtrs)", type: "text" },
      { name: "land_ownership_type", label: "Ownership Type", type: "select", options: ["Owned", "Leased", "Rented"] }
    ]
  },
  {
    id: "implementation_timeline",
    title: "21. Implementation Timeline",
    prompt_ref: "implementation_timeline",
    fields: [
      { name: "project_start_date", label: "Expected Start Date", type: "text", placeholder: "DD/MM/YYYY" },
      { name: "commercial_production_date", label: "Date of Commercial Production", type: "text", placeholder: "DD/MM/YYYY" },
      { name: "loan_tenure", label: "Loan Tenure (Years)", type: "text" },
      { name: "moratorium_period", label: "Moratorium Period (Months)", type: "text" }
    ]
  },
  {
    id: "conclusion",
    title: "Conclusion",
    prompt_ref: "conclusion",
    fields: [
      { name: "custom_conclusion", label: "Custom Conclusion (Optional)", type: "textarea" }
    ]
  }
];

const ReportSectionSelector = ({ onBack, onSubmit, initialData = {} }) => {
  const [selectedSections, setSelectedSections] = useState({});
  const [sectionData, setSectionData] = useState({});
  const [expandedSection, setExpandedSection] = useState(null);

  const fillTestData = () => {
    const testSelected = {};
    const testData = { ...sectionData }; // Keep existing mapped data

    SECTION_CONFIG.forEach(section => {
      testSelected[section.id] = true;
      if (!testData[section.id]) testData[section.id] = {};

      section.fields.forEach(field => {
        // Only fill if it was NOT auto-mapped from S1
        if (!testData[section.id][field.name]) {
          if (field.type === 'group_list') {
            testData[section.id][field.name] = [
              { [field.subFields[0].name]: "Item 1", [field.subFields[1].name]: "Value 1" },
              { [field.subFields[0].name]: "Item 2", [field.subFields[1].name]: "Value 2" }
            ];
          } else if (field.type === 'checkbox') {
            testData[section.id][field.name] = true;
          } else if (field.type === 'select') {
            testData[section.id][field.name] = field.options[0];
          } else if (field.type === 'radio') {
            testData[section.id][field.name] = field.options[0];
          } else if (field.type === 'textarea') {
            testData[section.id][field.name] = `Sample ${field.label} content for testing purpose. This displays a professional narrative description.`;
          } else {
            testData[section.id][field.name] = `Test ${field.label}`;
          }
        }
      });
    });

    // Special realistic values
    if (testData.implementation_timeline) {
      testData.implementation_timeline.project_start_date = "01/04/2025";
      testData.implementation_timeline.commercial_production_date = "01/10/2025";
      testData.implementation_timeline.loan_tenure = "7";
      testData.implementation_timeline.moratorium_period = "6";
    }

    setSelectedSections(testSelected);
    setSectionData(testData);
  };

  useEffect(() => {
    const initialSelected = {};
    SECTION_CONFIG.forEach(section => {
      initialSelected[section.id] = initialData.selected_sections?.[section.id] !== false;
    });
    setSelectedSections(initialSelected);

    // Grouping logic for prompts_data (Stage 2)
    // and Pre-filling from Stage 1 (initialData.prompts_data)
    if (initialData.prompts_data) {
      const stage1 = initialData.prompts_data;
      const getS1 = (section, cell) => stage1[section]?.[cell] || stage1[section]?.[cell.toLowerCase()] || '';

      const autoMapped = {};

      SECTION_CONFIG.forEach(section => {
        autoMapped[section.id] = {};
        
        // Specific pre-filling logic based on section id
        if (section.id === 'firm_constitution') {
          autoMapped[section.id] = {
            firm_name: getS1('General Information', 'i17') || stage1.firmName || stage1.firm_name || '',
            organisation_type: getS1('General Information', 'i7') || stage1.organisationType || '',
            proprietor_name: getS1('General Information', 'i8') || stage1.proprietorName || '',
            pan_number: getS1('General Information', 'i11') || stage1.panNo || '',
            aadhar_number: getS1('General Information', 'i10') || stage1.aadharNo || '',
            caste: getS1('General Information', 'i21') || stage1.caste || '',
            residential_address: getS1('General Information', 'i16') || stage1.address || ''
          };
        } else if (section.id === 'proprietor_background') {
          autoMapped[section.id] = {
            education_background: getS1('General Information', 'i19') || stage1.education || ''
          };
        } else if (section.id === 'product_details') {
          autoMapped[section.id] = {
            product_list: getS1('General Information', 'i15') || stage1.nature_of_business || ''
          };
        } else if (section.id === 'swot_analysis' || section.id === 'competitor_overview' || section.id === 'market_trend') {
          autoMapped[section.id] = {
            district_and_state: getS1('General Information', 'i16') || '', // Address usually contains city/state
            product_or_service_list: getS1('General Information', 'i15') || ''
          };
        } else if (section.id === 'manpower') {
          const skilled = parseInt(getS1('Expected Employment Generation', 'i24')) || 0;
          const semi = parseInt(getS1('Expected Employment Generation', 'i25')) || 0;
          const unskilled = parseInt(getS1('Expected Employment Generation', 'i26')) || 0;
          autoMapped[section.id] = {
            total_staff_count: (skilled + semi + unskilled).toString()
          };
        } else if (section.id === 'implementation_timeline') {
          // Means of Finance details: i59 (Start), i60 (Production), i47 (Tenure), i63 (Moratorium)
          const startDateRaw = getS1('Means of Finance details', 'i59');
          const reproMonthRaw = getS1('Means of Finance details', 'i60');
          const tenure = getS1('Means of Finance details', 'i47');
          const moratorium = getS1('Means of Finance details', 'i63');
          
          const formatDate = (raw) => {
            if (!raw || !raw.includes('-')) return raw || '';
            const [year, month] = raw.split('-');
            return `01/${month}/${year}`;
          };

          autoMapped[section.id] = {
            project_start_date: formatDate(startDateRaw),
            commercial_production_date: formatDate(reproMonthRaw),
            loan_tenure: tenure || '',
            moratorium_period: moratorium || ''
          };
        }
      });

      setSectionData(autoMapped);
    }
  }, [initialData]);

  const toggleSection = (id) => {
    const newValue = !selectedSections[id];
    setSelectedSections(prev => ({ ...prev, [id]: newValue }));
    if (newValue) {
      setExpandedSection(id);
    } else if (expandedSection === id) {
      setExpandedSection(null);
    }
  };

  const handleFieldChange = (sectionId, field, value) => {
    setSectionData(prev => ({
      ...prev,
      [sectionId]: {
        ...(prev[sectionId] || {}),
        [field]: value
      }
    }));
  };

  const handleGroupListChange = (sectionId, fieldName, index, subField, value) => {
    const list = [...(sectionData[sectionId]?.[fieldName] || [])];
    if (!list[index]) list[index] = {};
    list[index][subField] = value;
    handleFieldChange(sectionId, fieldName, list);
  };

  const addGroupItem = (sectionId, fieldName) => {
    const list = [...(sectionData[sectionId]?.[fieldName] || [])];
    list.push({});
    handleFieldChange(sectionId, fieldName, list);
  };

  const removeGroupItem = (sectionId, fieldName, index) => {
    const list = [...(sectionData[sectionId]?.[fieldName] || [])];
    list.splice(index, 1);
    handleFieldChange(sectionId, fieldName, list);
  };

  const renderField = (field, sectionId) => {
    const currentSectionData = sectionData[sectionId] || {};

    // Check if this field is already mapped from Stage 1 to avoid redundant inputs
    const mappedFieldsConfig = {
      firm_constitution: ['firm_name', 'organisation_type', 'proprietor_name', 'pan_number', 'aadhar_number', 'caste', 'residential_address'],
      proprietor_background: ['education_background'],
      product_details: ['product_list'],
      swot_analysis: ['district_and_state', 'product_or_service_list'],
      competitor_overview: ['district_and_state', 'product_or_service_list'],
      market_trend: ['district_and_state', 'product_or_service_list'],
      manpower: ['total_staff_count'],
      implementation_timeline: ['project_start_date', 'commercial_production_date', 'loan_tenure', 'moratorium_period']
    };

    const isAutoMappedField = mappedFieldsConfig[sectionId]?.includes(field.name);
    const hasValue = !!currentSectionData[field.name];

    // Hide field if it's auto-mapped AND has a value from Stage 1
    if (isAutoMappedField && hasValue) return null;

    if (field.dependsOn) {
      const depValue = currentSectionData[field.dependsOn.field];
      if (depValue !== field.dependsOn.value) return null;
    }

    if (field.type === 'group_list') {
      const items = currentSectionData[field.name] || [];
      return (
        <div key={field.name} className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">{field.label}</label>
          <div className="space-y-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex gap-3 items-start p-3 bg-gray-50 border border-gray-200 rounded-md">
                {field.subFields.map(sub => (
                  <div key={sub.name} className="flex-1">
                    <input
                      type="text"
                      placeholder={sub.label}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                      value={item[sub.name] || ''}
                      onChange={(e) => handleGroupListChange(sectionId, field.name, idx, sub.name, e.target.value)}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => removeGroupItem(sectionId, field.name, idx)}
                  className="flex-shrink-0 p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => addGroupItem(sectionId, field.name)}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            + Add {field.label}
          </button>
        </div>
      );
    }

    if (field.type === 'radio') {
      return (
        <div key={field.name} className="space-y-2">
          <span className="block text-sm font-medium text-gray-700">{field.label}</span>
          <div className="flex gap-6">
            {field.options.map(opt => (
              <label key={opt} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name={`${sectionId}-${field.name}`}
                  value={opt}
                  checked={currentSectionData[field.name] === opt || (!currentSectionData[field.name] && field.default === opt)}
                  onChange={(e) => handleFieldChange(sectionId, field.name, e.target.value)}
                  className="w-4 h-4 text-purple-600 border-gray-300 focus:ring-purple-500"
                />
                <span className="ml-2 text-sm text-gray-700">{opt}</span>
              </label>
            ))}
          </div>
        </div>
      )
    }

    if (field.type === 'checkbox') {
      return (
        <div key={field.name} className="flex items-center">
          <input
            type="checkbox"
            checked={!!currentSectionData[field.name]}
            onChange={(e) => handleFieldChange(sectionId, field.name, e.target.checked)}
            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
          />
          <label className="ml-2 text-sm text-gray-700">
            {field.label}
          </label>
        </div>
      )
    }

    if (field.type === 'select') {
      return (
        <div key={field.name} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">{field.label}</label>
          <select
            value={currentSectionData[field.name] || ''}
            onChange={(e) => handleFieldChange(sectionId, field.name, e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 bg-white"
          >
            <option value="">Select {field.label}</option>
            {field.options.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      )
    }

    return (
      <div key={field.name} className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        {field.type === 'textarea' ? (
          <textarea
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 resize-none"
            rows={3}
            placeholder={field.placeholder}
            value={currentSectionData[field.name] || ''}
            onChange={(e) => handleFieldChange(sectionId, field.name, e.target.value)}
          />
        ) : (
          <input
            type="text"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
            placeholder={field.placeholder}
            value={currentSectionData[field.name] || ''}
            onChange={(e) => handleFieldChange(sectionId, field.name, e.target.value)}
          />
        )}
      </div>
    );
  };


  const handleSubmit = () => {
    onSubmit({
      selected_sections: selectedSections,
      prompts_data: sectionData
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-8 px-6">
        {/* Header Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 p-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">Customize Your Report Sections</h2>
              <p className="text-sm text-gray-600 mt-1">
                Select the sections you want to include in the Detailed Project Report and provide necessary details.
              </p>
            </div>
            <button
              onClick={fillTestData}
              className="px-4 py-2 bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-md hover:bg-indigo-100 transition-colors text-sm font-medium"
            >
              Fill Test Data
            </button>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            {/* Sections List */}
            <div className="space-y-3">
              {SECTION_CONFIG.map(section => (
                <div
                  key={section.id}
                  className={`border rounded-lg transition-all ${selectedSections[section.id]
                    ? 'border-purple-200 bg-purple-50/30'
                    : 'border-gray-200 bg-white'
                    }`}
                >
                  {/* Section Header */}
                  <div
                    className="flex items-center justify-between px-4 py-3.5 cursor-pointer hover:bg-gray-50/50 transition-colors rounded-lg"
                    onClick={() => toggleSection(section.id)}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={!!selectedSections[section.id]}
                        onChange={(e) => { e.stopPropagation(); toggleSection(section.id); }}
                        className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 focus:ring-2 cursor-pointer"
                      />
                      <span className={`text-sm font-medium ${selectedSections[section.id] ? 'text-gray-900' : 'text-gray-600'
                        }`}>
                        {section.title}
                      </span>
                    </div>

                    {section.fields.length > 0 && selectedSections[section.id] && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedSection(expandedSection === section.id ? null : section.id);
                        }}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                      >
                        {expandedSection === section.id ?
                          <ChevronUpIcon className="w-5 h-5" /> :
                          <ChevronDownIcon className="w-5 h-5" />
                        }
                      </button>
                    )}
                  </div>

                  {/* Expandable Fields Section */}
                  {selectedSections[section.id] && section.fields.length > 0 && expandedSection === section.id && (
                    <div className="px-4 pb-4 border-t border-gray-100">
                      <div className="pt-4 space-y-4">
                        {(() => {
                          const renderedFields = section.fields.map(field => renderField(field, section.id)).filter(f => f !== null);
                          return renderedFields.length > 0 ? renderedFields : (
                            <div className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-md text-sm border border-blue-100">
                              <InformationCircleIcon className="w-4 h-4" />
                              <span>All details for this section are already pre-filled from your previous inputs.</span>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-lg">
            <div className="flex items-center justify-between">
              <Button
                variant="secondary"
                onClick={onBack}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Previous
              </Button>

              <Button
                onClick={handleSubmit}
                className="px-6 py-2 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>

  );
};

export default ReportSectionSelector;
