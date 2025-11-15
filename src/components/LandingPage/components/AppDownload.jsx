import React from "react";
import landingData from "../../../data/landingData.json";
import MobileScreen1 from "../../../assets/mobile-show-case-screen1.png";
import MobileScreen2 from "../../../assets/Mobile-screen-2.png";

const AppDownload = () => {
  const { appDownload } = landingData;

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center p-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold text-white font-['Manrope'] mb-6">
                {appDownload.title}
              </h2>
              <p className="text-xl text-purple-100 mb-8 font-['Inter'] leading-relaxed">
                {appDownload.subtitle}
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button className="px-8 py-4 bg-black hover:bg-gray-900 text-white rounded-lg font-['Manrope'] font-semibold transition-all duration-300">
                  {appDownload.appStoreText}
                </button>
                <button className="px-8 py-4 bg-white hover:bg-gray-100 text-purple-600 rounded-lg font-['Manrope'] font-semibold transition-all duration-300">
                  {appDownload.googlePlayText}
                </button>
              </div>
            </div>

            {/* App mockup with images */}
            {/* App mockup with images - Ultra Sharp Version */}
            <div className="relative">
              <div className="flex ">
                {/* First Phone */}
                <div className="w-120 h-20">
                  <img
                    src={MobileScreen1}
                    alt="Wallet Screen"
                    className="w-full h-50 object-contain drop-shadow-2xl rounded-xl"
                    style={{ imageRendering: "crisp-edges" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppDownload;
