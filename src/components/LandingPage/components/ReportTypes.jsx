import React from 'react';
import { ArrowRight } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const ReportTypes = () => {
  const { reportTypes } = landingData;

  return (
    <section className="py-24 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-purple-600 font-bold mb-4 font-['Inter']">
            {reportTypes.subtitle}
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            {reportTypes.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reportTypes.reports.map((report, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 group"
            >
              {/* Placeholder for report image */}
              <div className="h-48 bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                <div className="text-gray-500 font-['Inter'] text-sm">Report Image</div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3 font-['Manrope']">
                  {report.title}
                </h3>
                <p className="text-gray-600 font-['Inter'] mb-4 leading-relaxed">
                  {report.description}
                </p>
                               <button className="flex items-center gap-2 text-purple-600 font-semibold font-['Inter'] group-hover:gap-3 transition-all">
                  Learn More
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReportTypes;

