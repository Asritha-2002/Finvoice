import React from 'react';
import { Sparkles, FileText, TrendingUp, BarChart3 } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const iconMap = {
  FileText,
  TrendingUp,
  BarChart3
};

const AIShowcase = () => {
  const { aiShowcase } = landingData;

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700 font-['Inter']">
                {aiShowcase.badge}
              </span>
            </div>
            
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-6">
              {aiShowcase.title}
            </h2>
            
            <p className="text-xl text-gray-600 font-['Inter'] mb-8 leading-relaxed">
              {aiShowcase.subtitle}
            </p>

            <div className="space-y-4">
              {aiShowcase.features.map((item, idx) => {
                const Icon = iconMap[item.icon];
                
                return (
                  <div key={idx} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 flex-shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 font-['Manrope'] mb-1">
                        {item.title}
                      </h4>
                      <p className="text-gray-600 font-['Inter'] text-sm">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="ml-3 text-sm text-gray-600 font-['Inter']">
                  AI_Content_Generator
                </span>
              </div>

              <div className="p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
                  <span className="text-sm font-medium text-purple-700 font-['Inter']">
                    Generating SWOT Analysis...
                  </span>
                </div>

                <div className="bg-gray-50 rounded-xl p-6 mb-6">
                  <h4 className="text-sm font-bold text-purple-600 mb-3 font-['Manrope']">
                    STRENGTHS
                  </h4>
                  <div className="space-y-2">
                    <div className="h-2 bg-purple-200 rounded-full w-full animate-pulse"></div>
                    <div className="h-2 bg-purple-200 rounded-full w-5/6 animate-pulse delay-75"></div>
                    <div className="h-2 bg-purple-200 rounded-full w-4/6 animate-pulse delay-150"></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-xs text-gray-500 mb-2 font-['Inter']">Progress</div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{width: '68%'}}></div>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="text-xs text-gray-500 mb-2 font-['Inter']">Words</div>
                    <div className="text-2xl font-bold text-purple-600 font-['Manrope']">1,247</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-purple-100 rounded-full blur-3xl opacity-50"></div>
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIShowcase;
