import React from 'react';
import { Star } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const Testimonials = () => {
  const { testimonials } = landingData;

  return (
    <section className="py-24 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            Loved by entrepreneurs everywhere
          </h2>
          <p className="text-xl text-gray-600 font-['Inter']">
            See what our users have to say
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div 
              key={idx}
              className="bg-white rounded-2xl border border-gray-200 p-8 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              
              <p className="text-gray-700 font-['Inter'] leading-relaxed mb-6">
                "{testimonial.content}"
              </p>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center text-white font-bold font-['Manrope']">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-bold text-gray-900 font-['Manrope']">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-600 font-['Inter']">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
