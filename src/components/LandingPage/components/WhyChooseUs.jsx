import React from 'react';
import landingData from '../../../data/landingData.json';

const colorMap = {
  purple: 'from-purple-50 to-white border-purple-200',
  blue: 'from-blue-50 to-white border-blue-200',
  orange: 'from-orange-50 to-white border-orange-200'
};

const WhyChooseUs = () => {
  const { whyChooseUs } = landingData;

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {whyChooseUs.map((item, idx) => (
            <div 
              key={idx}
              className={`bg-gradient-to-br ${colorMap[item.color]} rounded-3xl border p-8 hover:shadow-xl transition-all duration-300`}
            >
              <div className="inline-block px-4 py-2 bg-white rounded-full mb-6 shadow-sm">
                <span className="text-sm font-bold text-gray-700 font-['Inter']">
                  {item.badge}
                </span>
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 font-['Manrope'] leading-tight">
                {item.title}
              </h3>

              {/* Placeholder for illustration */}
              <div className="mt-8 h-48 bg-white/50 rounded-2xl flex items-center justify-center">
                <div className="text-gray-400 font-['Inter'] text-sm">Illustration</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
