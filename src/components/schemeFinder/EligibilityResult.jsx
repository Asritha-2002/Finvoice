import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FileText,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Award,
  Users,
  Building2,
  Wallet,
} from "lucide-react";
import Footer from "../LandingPage/components/Footer";

const iconMap = {
  Award,
  Building2,
  Wallet,
  Users,
};

const EligibilityResult = () => {
  const location = useLocation();
  const { result } = location.state || {};

  if (!result) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Result Found</h1>
          <Link
            to="/schemes"
            className="text-purple-600 hover:text-purple-700 font-semibold"
          >
            Go back to Scheme Finder
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-lg border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 font-['Manrope']">
                DPR Platform
              </span>
            </Link>

            <Link
              to="/schemes"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-['Inter']"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Eligibility Checker
            </Link>
          </div>
        </div>
      </nav>

      {/* Result Section */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <div className="flex justify-center mb-4">
              {result.status === "Eligible" ? (
                <CheckCircle className="w-16 h-16 text-green-600" />
              ) : (
                <XCircle className="w-16 h-16 text-red-600" />
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
              {result.title}
            </h1>
            <p className="text-xl text-gray-600 font-['Inter']">
              Status: <span className={`font-semibold ${result.status === 'Eligible' ? 'text-green-600' : 'text-red-600'}`}>
                {result.status}
              </span>
            </p>
          </div>

          {/* Eligible Schemes */}
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 font-['Manrope'] mb-8 text-center">
              Eligible Schemes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {result.schemes.map((scheme, idx) => {
                const Icon = iconMap.Award; // Default icon, or map based on scheme
                return (
                  <div
                    key={idx}
                    className="bg-gradient-to-br from-purple-50 to-white rounded-xl border border-purple-200 p-8 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 mb-2 font-['Manrope']">
                          {scheme.name}
                        </h3>
                        <p className="text-gray-600 font-['Inter'] mb-4">
                          {scheme.description}
                        </p>
                        <div className="text-purple-600 font-bold text-lg font-['Inter'] mb-4">
                          Subsidy: {scheme.subsidy}
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-2 font-['Manrope']">
                          Requirements:
                        </h4>
                        <ul className="list-disc list-inside text-gray-700 font-['Inter'] space-y-1">
                          {scheme.requirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Suggestions */}
          <div className="bg-gray-50 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-gray-900 font-['Manrope'] mb-8 text-center">
              Suggestions
            </h2>
            <ul className="list-disc list-inside text-gray-700 font-['Inter'] space-y-3 max-w-2xl mx-auto">
              {result.suggestions.map((sug, idx) => (
                <li key={idx} className="text-lg">{sug}</li>
              ))}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="text-center mt-12">
            <Link
              to="/schemes"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-lg font-['Manrope'] font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Check Another Eligibility
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default EligibilityResult;