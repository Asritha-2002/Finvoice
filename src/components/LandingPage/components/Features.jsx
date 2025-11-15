import React from 'react';
import { Sparkles, BarChart3, Search, FileCheck, Wallet, Users } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const iconMap = {
  Sparkles,
  BarChart3,
  Search,
  FileCheck,
  Wallet,
  Users
};

const Features = () => {
  const { features } = landingData;

  return (
    <section id="features" className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            {features.title}
          </h2>
          <p className="text-xl text-gray-600 font-['Inter'] max-w-2xl mx-auto">
            {features.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.items.map((feature, idx) => {
            const Icon = iconMap[feature.icon];
            
            return (
              <div 
                key={idx}
                className="group p-8 bg-white rounded-2xl border border-gray-200 hover:border-purple-300 hover:shadow-xl transition-all duration-300"
              >
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 font-['Manrope']">
                  {feature.title}
                </h3>
                <p className="text-gray-600 font-['Inter'] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
