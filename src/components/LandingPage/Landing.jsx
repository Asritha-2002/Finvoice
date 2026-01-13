import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Menu, X } from "lucide-react";
import landingData from "../../data/landingData.json";
import Hero from "./components/Hero";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import AIShowcase from "./components/AIShowcase";
import FinancialProjections from "./components/FinancialProjections";
import WhyChooseUs from "./components/WhyChooseUs";
import ReportTypes from "./components/ReportTypes";
import AppDownload from "./components/AppDownload";
import Testimonials from "./components/Testimonials";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import { useAuth } from "../../hooks/useAuth";

const Landing = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { navigation, trustedBy } = landingData;
  const navigate = useNavigate();
  const { handleLogout } = useAuth();

  // Clear all storage and Redux state when landing page loads
  useEffect(() => {
    // Clear localStorage
    localStorage.clear();

    // Clear sessionStorage
    sessionStorage.clear();

    // Clear all cookies
    const clearAllCookies = () => {
      const cookies = document.cookie.split(";");

      for (let cookie of cookies) {
        const eqPos = cookie.indexOf("=");
        const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();

        // Clear cookie by setting expiration to past date
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=" + window.location.hostname;
        document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=." + window.location.hostname;
      }
    };

    clearAllCookies();

    // Logout user and clear auth state
    handleLogout();

  }, [handleLogout]);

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
                {navigation.logo}
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8 font-['Inter']">
              {navigation.links.map((link, idx) => (
                <Link
                  key={idx}
                  to={link.href}
                  className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
                >
                  {link.label}
                </Link>
              ))}
              <button
                className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
                onClick={() => navigate(navigation.loginText.href)}
              >
                {navigation.loginText.text}
              </button>
              <button
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium text-sm transition-all duration-300 shadow-sm"
                onClick={() => navigate(navigation.ctaText.href)}
              >
                {navigation.ctaText.text}
              </button>
            </div>

            <button
              className="md:hidden text-gray-900"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 pb-4 space-y-3 font-['Inter']">
              {navigation.links.map((link, idx) => (
                <Link
                  key={idx}
                  to={link.href}
                  className="block text-gray-600 hover:text-gray-900"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <button className="block text-gray-600 hover:text-gray-900" onClick={() => navigate(navigation.loginText.href)}>
                {navigation.loginText.text}
              </button>
              <button className="w-full px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium text-sm">
                {navigation.ctaText.text}
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <Hero />

      {/* Trusted By Section */}
      <section className="py-16 px-6 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-sm font-medium text-gray-500 mb-8 font-['Inter']">
            TRUSTED BY LEADING ORGANIZATIONS
          </p>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-50">
            {trustedBy.map((brand, idx) => (
              <div
                key={idx}
                className="text-2xl font-bold text-gray-400 font-['Manrope']"
              >
                {brand}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <Features />

      {/* How It Works */}
      <HowItWorks />

      {/* AI Showcase */}
      <AIShowcase />

      {/* Financial Projections */}
      <FinancialProjections />

      {/* Why Choose Us */}
      <WhyChooseUs />

      {/* Report Types */}
      <ReportTypes />

      {/* App Download */}
      <AppDownload />

      {/* Testimonials */}
      <Testimonials />

      {/* CTA */}
      <CTA />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Landing;
