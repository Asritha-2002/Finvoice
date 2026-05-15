import React from "react";
import { Link } from "react-router-dom";
import { FileText, ArrowLeft, Award, Building2, Wallet, Users } from "lucide-react";
import schemeData from "../../data/schemeData.json";
import Footer from "../LandingPage/components/Footer";

const iconMap = {
  Award,
  Building2,
  Wallet,
  Users,
};

const colorMap = {
  purple: {
    bg: "from-purple-50 to-white",
    border: "border-purple-200",
    icon: "bg-purple-600",
  },
  blue: {
    bg: "from-blue-50 to-white",
    border: "border-blue-200",
    icon: "bg-blue-600",
  },
  green: {
    bg: "from-green-50 to-white",
    border: "border-green-200",
    icon: "bg-green-600",
  },
  orange: {
    bg: "from-orange-50 to-white",
    border: "border-orange-200",
    icon: "bg-orange-600",
  },
};

/**
 * `/schemes` — scheme overview hub (PMEGP form lives at `/schemes/pmegp`).
 */
const SchemeFinder = () => {
  const { title, subtitle, schemes } = schemeData;

  return (
    <div className="min-h-screen bg-white">
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-lg border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 font-['Manrope']">
                Finvois
              </span>
            </Link>

            <Link
              to="/"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors font-['Inter']"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 font-['Manrope'] mb-4">
            {title}
          </h1>
          <p className="text-xl text-gray-600 font-['Inter'] mb-6">{subtitle}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/schemes/pmegp"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-purple-600 text-white font-semibold text-sm hover:bg-purple-700 transition-colors"
            >
              PMEGP — start application
            </Link>
            <Link
              to="/schemes/ap-idp"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold text-sm hover:bg-gray-800 transition-colors"
            >
              AP IDP 4.0 — start questionnaire
            </Link>
            <Link
              to="/client-screening"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border-2 border-purple-200 text-purple-800 bg-white font-semibold text-sm hover:bg-purple-50 transition-colors"
            >
              Client screening — contact only
            </Link>
          </div>
        </div>
      </section>

      <section className="pb-24 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-['Manrope'] mb-4">
              Available schemes
            </h2>
            <p className="text-lg text-gray-600 font-['Inter']">
              Explore government schemes and funding opportunities
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {schemes.map((scheme, idx) => {
              const Icon = iconMap[scheme.icon];
              const colors = colorMap[scheme.color];

              return (
                <div
                  key={idx}
                  className={`bg-gradient-to-br ${colors.bg} rounded-xl border ${colors.border} p-8 hover:shadow-xl transition-all duration-300`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 ${colors.icon} rounded-lg flex items-center justify-center flex-shrink-0`}
                    >
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2 font-['Manrope']">
                        {scheme.title}
                      </h3>
                      <p className="text-gray-600 font-['Inter'] mb-4">
                        {scheme.description}
                      </p>
                      <div
                        className={`text-${scheme.color}-600 font-bold text-lg font-['Inter']`}
                      >
                        {scheme.subsidy}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default SchemeFinder;
