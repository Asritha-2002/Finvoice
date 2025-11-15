import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Mail, Phone, MapPin } from 'lucide-react';
import landingData from '../../../data/landingData.json';

const Footer = () => {
  const { footer } = landingData;

  return (
    <footer className="py-16 px-6 bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold font-['Manrope']">
                DPR Platform
              </span>
            </div>
            <p className="text-gray-400 font-['Inter'] mb-6 leading-relaxed">
              {footer.description}
            </p>

            {/* Contact Information */}
            <div className="space-y-3 mb-6">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <a href={`mailto:${footer.contact.email}`} className="text-gray-400 hover:text-white transition-colors font-['Inter']">
                  {footer.contact.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <a href={`tel:${footer.contact.phone}`} className="text-gray-400 hover:text-white transition-colors font-['Inter']">
                  {footer.contact.phone}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-400 font-['Inter'] leading-relaxed">
                  {footer.contact.address}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              {footer.social.map((social, idx) => (
                <a 
                  key={idx}
                  href="#" 
                  className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                >
                  <span className="text-sm font-bold">{social.charAt(0)}</span>
                </a>
              ))}
            </div>
          </div>

          {footer.sections.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-lg font-bold mb-4 font-['Manrope']">
                {section.title}
              </h4>
              <ul className="space-y-3 font-['Inter']">
                {section.links.map((link, linkIdx) => (
                  <li key={linkIdx}>
                    <Link 
                      to={link.href} 
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 font-['Inter'] text-sm text-center md:text-left">
              {footer.copyright}
            </p>
            <div className="flex gap-6 font-['Inter'] text-sm">
              {footer.legal.map((item, idx) => (
                <Link 
                  key={idx}
                  to={item.href} 
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
