/**
 * Main App Component
 * Routing and Protected Routes
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./hooks";
import {
  AuthPage,
  DashboardPage,
  GeneratePage,
  ReportsPage,
  Stage1Page,
  Stage2Page,
  Stage3Page,
  FRCC1FormPage,
  ProfilePage,
  AdminPage,
} from "./pages";
import FRCC2FormPage from "./pages/FRCC2FormPage";
import FRCC3FormPage from "./pages/FRCC3FormPage";
import FRCC4FormPage from "./pages/FRCC4FormPage";
import FRCC5FormPage from "./pages/FRCC5FormPage";
import FRCC6FormPage from "./pages/FRCC6FormPage";
import FRTermLoanFormPage from "./pages/FRTermLoanFormPage";
import FRTermLoanWithStockFormPage from "./pages/FRTermLoanWithStockFormPage";
import FRTermLoanCCFormPage from "./pages/FRTermLoanCCFormPage";
import APITestPage from "./pages/APITestPage";
import ReportReadyPage from "./pages/ReportReadyPage";
import Landing from "./components/LandingPage/Landing";
import Pricing from "./components/Pricing/Pricing";
import SchemeFinder from "./components/schemeFinder/SchemeFinder";
import EligibilityResult from "./components/schemeFinder/EligibilityResult";
import FAQ from "./components/FAQ/FQA";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  console.log(
    "🔒 ProtectedRoute - isAuthenticated:",
    isAuthenticated,
    "user:",
    user
  );
  return isAuthenticated ? children : <Navigate to="/auth" replace />;
};

// Public Route Component (redirect to dashboard if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  console.log(
    "🌐 PublicRoute - isAuthenticated:",
    isAuthenticated,
    "user:",
    user
  );
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
};

function App() {
  return (
    <BrowserRouter>
      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#fff",
            color: "#363636",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />

      {/* Routes */}
      <Routes>
        {/* Public Routes */}
        <Route
          path="/auth"
          element={
            <PublicRoute>
              <AuthPage />
            </PublicRoute>
          }
        />

        {/* API Test Route (for development) */}
        <Route path="/api-test" element={<APITestPage />} />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/generate"
          element={
            <ProtectedRoute>
              <GeneratePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/:templateId"
          element={
            <ProtectedRoute>
              <FRCC1FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/frcc2"
          element={
            <ProtectedRoute>
              <FRCC2FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/frcc3"
          element={
            <ProtectedRoute>
              <FRCC3FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/frcc4"
          element={
            <ProtectedRoute>
              <FRCC4FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/frcc5"
          element={
            <ProtectedRoute>
              <FRCC5FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/frcc6"
          element={
            <ProtectedRoute>
              <FRCC6FormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/term-loan"
          element={
            <ProtectedRoute>
              <FRTermLoanFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/term-loan-with-stock"
          element={
            <ProtectedRoute>
              <FRTermLoanWithStockFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/form/term-loan-cc"
          element={
            <ProtectedRoute>
              <FRTermLoanCCFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stage1"
          element={
            <ProtectedRoute>
              <Stage1Page />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stage2"
          element={
            <ProtectedRoute>
              <Stage2Page />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stage3"
          element={
            <ProtectedRoute>
              <Stage3Page />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report-ready"
          element={
            <ProtectedRoute>
              <ReportReadyPage />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route path="/" element={<Landing />} />
         <Route path="/pricing" element={<Pricing />} />
        <Route path="/schemes" element={<SchemeFinder />} />
        <Route path="/eligibility-result" element={<EligibilityResult />} />
        <Route path="/faq" element={<FAQ />} />

        {/* 404 Route */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
                <p className="text-xl text-gray-600 mb-8">Page not found</p>
                <a
                  href="/dashboard"
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Go to Dashboard
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
