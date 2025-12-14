import React, { useState, useEffect } from 'react';
import { XMarkIcon, CreditCardIcon } from '@heroicons/react/24/outline';
import { reportAPI, pricingAPI } from '../../api/endpoints';
import toast from 'react-hot-toast';

/**
 * Payment Modal for Pay-Per-Report System
 * Shows template pricing and initiates Razorpay payment
 */
const PaymentModal = ({ 
  isOpen, 
  onClose, 
  templateId, 
  reportTitle,
  onPaymentSuccess 
}) => {
  const [loading, setLoading] = useState(false);
  const [pricing, setPricing] = useState(null);
  const [loadingPricing, setLoadingPricing] = useState(true);
  const [selectedSheets, setSelectedSheets] = useState({});

  // Fetch template pricing when modal opens
  useEffect(() => {
    if (isOpen && templateId) {
      fetchPricing();
    }
  }, [isOpen, templateId]);

  const fetchPricing = async () => {
    try {
      setLoadingPricing(true);
      const response = await pricingAPI.getTemplatePricing(templateId);
      setPricing(response.data);
      
      // Initialize selected sheets (all included sheets are selected by default)
      if (response.data.sheet_pricing && Array.isArray(response.data.sheet_pricing)) {
        const initialSelection = {};
        response.data.sheet_pricing.forEach(sheet => {
          initialSelection[sheet.sheet_name] = sheet.is_included;
        });
        setSelectedSheets(initialSelection);
      }
    } catch (error) {
      console.error('Failed to fetch pricing:', error);
      // Use default pricing if fetch fails
      setPricing({
        price_per_credit: 500,
        credits_required: 1,
        is_default: true
      });
    } finally {
      setLoadingPricing(false);
    }
  };

  const toggleSheet = (sheetName) => {
    setSelectedSheets(prev => ({
      ...prev,
      [sheetName]: !prev[sheetName]
    }));
  };

  const calculateTotalPrice = () => {
    if (!pricing) return 500;
    
    if (!pricing.sheet_pricing || pricing.sheet_pricing.length === 0) {
      return pricing.effective_price || pricing.total_price || pricing.base_price || 500;
    }

    let total = pricing.base_price || 0;
    
    pricing.sheet_pricing.forEach(sheet => {
      if (selectedSheets[sheet.sheet_name]) {
        total += sheet.price || 0;
      }
    });

    return total;
  };

  const handlePayment = async () => {
    try {
      setLoading(true);

      // Calculate final amount based on selected sheets
      const finalAmount = calculateTotalPrice();

      // Prepare selected sheets data
      const selectedSheetsData = pricing?.sheet_pricing?.filter(
        sheet => selectedSheets[sheet.sheet_name]
      ).map(sheet => ({
        sheet_name: sheet.sheet_name,
        display_name: sheet.display_name,
        price: sheet.price
      })) || [];

      // Step 1: Create payment order
      const orderResponse = await reportAPI.createReportPaymentOrder(
        templateId,
        reportTitle || `Report - ${templateId}`,
        null, // stage_id
        finalAmount,
        selectedSheetsData
      );

      const { 
        report_id, 
        amount, 
        currency, 
        razorpay_order_id, 
        razorpay_key_id 
      } = orderResponse.data;

      // Check if Razorpay is available
      if (!razorpay_key_id || !razorpay_order_id) {
        // Dev mode without Razorpay - simulate success
        toast.success('Payment simulation successful (Dev Mode)');
        onPaymentSuccess({ report_id, amount, simulated: true });
        onClose();
        return;
      }

      // Step 2: Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = () => {
        // Step 3: Initialize Razorpay
        const options = {
          key: razorpay_key_id,
          amount: amount * 100, // Convert to paise
          currency: currency,
          name: 'CA Excel Reports',
          description: reportTitle || `Report - ${templateId}`,
          order_id: razorpay_order_id,
          handler: async function (response) {
            try {
              // Step 4: Verify payment
              const verifyResponse = await reportAPI.verifyReportPayment(report_id, {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              });

              toast.success('Payment successful!');
              onPaymentSuccess({ 
                report_id, 
                amount, 
                payment_id: response.razorpay_payment_id,
                order_id: verifyResponse.data.order_id
              });
              onClose();
            } catch (error) {
              console.error('Payment verification failed:', error);
              toast.error('Payment verification failed. Please contact support.');
            }
          },
          prefill: {
            name: '',
            email: '',
            contact: '',
          },
          theme: {
            color: '#7C3AED',
          },
          modal: {
            ondismiss: function () {
              setLoading(false);
              toast.error('Payment cancelled');
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setLoading(false);
      };

      script.onerror = () => {
        setLoading(false);
        toast.error('Failed to load payment gateway');
      };
    } catch (error) {
      console.error('Payment initiation failed:', error);
      toast.error(error.response?.data?.error || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const amount = calculateTotalPrice();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full p-6 transform transition-all">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>

          {/* Header */}
          <div className="text-center mb-6">
            <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <CreditCardIcon className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Complete Payment
            </h2>
            <p className="text-gray-600">
              Pay to generate your final report
            </p>
          </div>

          {/* Pricing Info */}
          {loadingPricing ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading pricing...</p>
            </div>
          ) : (
            <>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-600">Report Type:</span>
                  <span className="font-medium text-gray-900">{templateId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Report Title:</span>
                  <span className="font-medium text-gray-900 truncate ml-2" title={reportTitle}>
                    {reportTitle || 'Financial Report'}
                  </span>
                </div>
              </div>

              {/* Pricing Breakdown */}
              <div className="bg-white border border-gray-200 rounded-lg p-4 mb-4 max-h-64 overflow-y-auto">
                <h3 className="font-semibold text-gray-900 mb-3">Pricing Details</h3>
                
                {/* Base Price */}
                <div className="flex justify-between items-center mb-3 pb-3 border-b border-gray-200">
                  <span className="text-gray-700">Base Price</span>
                  <span className="font-semibold text-gray-900">₹{pricing?.base_price || 0}</span>
                </div>

                {/* Sheet Pricing */}
                {pricing?.sheet_pricing && pricing.sheet_pricing.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">Additional Sheets:</p>
                    {pricing.sheet_pricing.map((sheet, index) => (
                      <label 
                        key={index}
                        className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors"
                      >
                        <div className="flex items-center flex-1">
                          <input
                            type="checkbox"
                            checked={selectedSheets[sheet.sheet_name] || false}
                            onChange={() => toggleSheet(sheet.sheet_name)}
                            className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                          />
                          <span className="ml-3 text-sm text-gray-700">
                            {sheet.display_name || sheet.sheet_name}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          ₹{sheet.price || 0}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {pricing?.is_default && (
                  <div className="text-xs text-amber-600 mt-3 p-2 bg-amber-50 rounded">
                    * Default pricing (not configured by admin)
                  </div>
                )}
              </div>

              {/* Total Amount */}
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium">Total Amount</span>
                  <span className="text-3xl font-bold text-gray-900">
                    ₹{amount}
                    <span className="text-base text-gray-600 font-normal">.00</span>
                  </span>
                </div>
              </div>

              {/* Payment Button */}
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : (
                  `Pay ₹${amount}`
                )}
              </button>

              {/* Security Notice */}
              <p className="text-center text-xs text-gray-500 mt-4">
                🔒 Secure payment powered by Razorpay
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
