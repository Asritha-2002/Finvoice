import React from 'react';
import { BarChart3, CheckCircle } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const FinancialProjections = () => {
  const { financialProjections } = landingData;

  return (
    <section className="py-24 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <h4 className="font-bold text-gray-900 font-['Manrope']">
                  5-Year Financial Projection
                </h4>
              </div>

              <div className="p-8">
                <div className="overflow-x-auto mb-6">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 text-sm font-medium text-gray-600 font-['Inter']">
                          Year
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-600 font-['Inter']">
                          Revenue
                        </th>
                        <th className="text-right py-3 text-sm font-medium text-gray-600 font-['Inter']">
                          Profit
                        </th>
                      </tr>
                    </thead>
                    <tbody className="font-['Inter']">
                      {financialProjections.data.map((row, idx) => (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-3 text-gray-900">Year {row.year}</td>
                          <td className="text-right text-gray-900">₹{row.revenue}</td>
                          <td className="text-right text-green-600 font-medium">₹{row.profit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-700 font-['Inter']">
                      Break-even Period
                    </span>
                    <span className="text-2xl font-bold text-purple-600 font-['Manrope']">
                      {financialProjections.breakEven}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full mb-6">
              <BarChart3 className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700 font-['Inter']">
                {financialProjections.badge}
              </span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-6">
              {financialProjections.title}
            </h2>
            
            <p className="text-xl text-gray-600 font-['Inter'] mb-8 leading-relaxed">
              {financialProjections.subtitle}
            </p>

            <div className="space-y-4">
              {financialProjections.benefits.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                  <span className="text-gray-700 font-['Inter']">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinancialProjections;
