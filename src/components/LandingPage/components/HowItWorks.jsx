import React from 'react';
import { ChevronRight } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const HowItWorks = () => {
  const { howItWorks } = landingData;

  return (
    <section id="how-it-works" className="py-24 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            {howItWorks.title}
          </h2>
          <p className="text-xl text-gray-600 font-['Inter']">
            {howItWorks.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {howItWorks.steps.map((item, idx) => (
            <div key={idx} className="relative">
                          <div className="bg-white rounded-2xl border border-gray-200 p-8 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-xl font-['Manrope'] mb-6">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 font-['Manrope']">
                  {item.title}
                </h3>
                <p className="text-gray-600 font-['Inter']">
                  {item.desc}
                </p>
              </div>
              {idx < howItWorks.steps.length - 1 && idx % 3 !== 2 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <ChevronRight className="w-8 h-8 text-gray-300" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;

