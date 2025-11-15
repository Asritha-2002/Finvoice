import React from 'react';
import { ArrowRight, CheckCircle } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const CTA = () => {
  const { cta } = landingData;

  return (
    <section className="py-24 px-6 bg-gradient-to-br from-purple-600 to-purple-700">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold text-white font-['Manrope'] mb-6">
          {cta.title}
        </h2>
        
        <p className="text-xl text-purple-100 mb-10 font-['Inter']">
          {cta.subtitle}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
          <button className="px-10 py-4 bg-white hover:bg-gray-50 text-purple-600 rounded-lg font-['Manrope'] font-semibold text-lg transition-all duration-300 shadow-xl flex items-center gap-2">
            {cta.primaryCTA}
            <ArrowRight className="w-5 h-5" />
          </button>
          <button className="px-10 py-4 bg-transparent border-2 border-white hover:bg-white/10 text-white rounded-lg font-['Manrope'] font-semibold text-lg transition-all duration-300">
            {cta.secondaryCTA}
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-6 text-sm font-['Inter'] text-purple-100">
          {cta.benefits.map((benefit, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CTA;
