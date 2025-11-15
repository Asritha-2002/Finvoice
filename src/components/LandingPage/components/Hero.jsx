import React from 'react';
import { ArrowRight, Play, CheckCircle, Sparkles, FileText, Clock } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const iconMap = {
  FileText: FileText,
  CheckCircle: CheckCircle,
  Clock: Clock
};

const colorMap = {
  purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
  green: { bg: 'bg-green-100', text: 'text-green-600' },
  blue: { bg: 'bg-blue-100', text: 'text-blue-600' }
};

const Hero = () => {
  const { hero } = landingData;

  return (
    <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-purple-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full mb-8">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700 font-['Inter']">
              {hero.badge}
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 font-['Manrope'] leading-tight mb-6 max-w-4xl mx-auto">
            {hero.title} <span className="text-purple-600">{hero.titleHighlight}</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-3xl mx-auto font-['Inter'] leading-relaxed">
            {hero.subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <button className="px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-['Manrope'] font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2">
              {hero.primaryCTA}
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="px-8 py-4 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-900 rounded-lg font-['Manrope'] font-semibold text-lg transition-all duration-300 flex items-center gap-2">
              <Play className="w-5 h-5" />
              {hero.secondaryCTA}
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm font-['Inter'] text-gray-600">
            {hero.benefits.map((benefit, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Mockup */}
        <div className="relative max-w-6xl mx-auto mt-16">
          <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="flex items-center gap-2 px-6 py-4 bg-gray-50 border-b border-gray-200">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="ml-4 text-sm text-gray-600 font-['Inter']">
                DPR_Generation_Dashboard.pdf
              </span>
            </div>
            
            <div className="p-8 bg-gradient-to-br from-gray-50 to-white">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {hero.stats.map((stat, idx) => {
                  const Icon = iconMap[stat.icon];
                  const colors = colorMap[stat.color];
                  
                  return (
                    <div key={idx} className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`w-12 h-12 ${colors.bg} rounded-lg flex items-center justify-center`}>
                          <Icon className={`w-6 h-6 ${colors.text}`} />
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-gray-900 font-['Manrope']">
                            {stat.value}
                          </div>
                          <div className="text-sm text-gray-600 font-['Inter']">
                            {stat.label}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center gap-3 mb-4">
                  <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
                  <span className="text-sm font-medium text-purple-700 font-['Inter']">
                    AI Generating Content...
                  </span>
                </div>
                <div className="space-y-3">
                  <div className="h-3 bg-gradient-to-r from-purple-200 to-purple-100 rounded-full w-full"></div>
                  <div className="h-3 bg-gradient-to-r from-purple-200 to-purple-100 rounded-full w-5/6"></div>
                  <div className="h-3 bg-gradient-to-r from-purple-200 to-purple-100 rounded-full w-4/6"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
