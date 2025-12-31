import React, { useState, useEffect } from 'react';
import { TenantProvider } from './src/core/contexts/TenantContext';
import { AuthProvider } from './src/core/contexts/AuthContext';
import { useTenant } from './src/core/contexts/TenantContext';
import { useAuth } from './src/core/contexts/AuthContext';
import AdminDashboard from './src/platform-admin/AdminDashboard';
import MainLayout from './src/core/components/Layout/MainLayout';
import Dashboard from './src/core/components/Dashboard';
import PatientList from './src/modules/patients/PatientList';
import AppointmentList from './src/modules/appointments/AppointmentList';
import InvoiceList from './src/modules/billing/InvoiceList';
import LoyaltyDashboard from './src/modules/loyalty/LoyaltyDashboard';
import { Shield, Building2 } from 'lucide-react';

// Main App Router Component
const AppRouter = () => {
  const { currentClinic, setCurrentClinic, isLoading: tenantLoading } = useTenant();
  const { user } = useAuth();

  const [mode, setMode] = useState<'admin' | 'clinic'>('clinic');
  const [currentView, setCurrentView] = useState<string>('dashboard');

  // Check if we should show admin mode (for platform admins)
  useEffect(() => {
    // Check URL hash or localStorage for admin mode
    const isAdminMode = window.location.hash === '#admin' ||
      localStorage.getItem('admin_mode') === 'true';
    if (isAdminMode) {
      setMode('admin');
    }
  }, []);

  const handleEnterAdminMode = () => {
    setMode('admin');
    localStorage.setItem('admin_mode', 'true');
    window.location.hash = 'admin';
  };

  const handleExitAdminMode = () => {
    setMode('clinic');
    localStorage.removeItem('admin_mode');
    window.location.hash = '';
  };

  const handleSelectClinic = (subdomain: string) => {
    // Reload clinic by subdomain
    window.location.reload();
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
  };

  // Loading state
  if (tenantLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Admin Mode
  if (mode === 'admin') {
    return (
      <AdminDashboard
        onSelectClinic={handleSelectClinic}
        onExit={handleExitAdminMode}
      />
    );
  }

  // Clinic Selection (if no clinic loaded)
  if (!currentClinic) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Building2 size={32} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Dental OS
              </h1>
              <p className="text-gray-600">
                Multi-Tenant Practice Management System
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleEnterAdminMode}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3 rounded-lg transition font-medium"
              >
                <Shield size={20} />
                Platform Admin Access
              </button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">or</span>
                </div>
              </div>

              <div className="text-center text-sm text-gray-600 p-4 bg-gray-50 rounded-lg">
                No clinic selected. Please contact your administrator or access the platform admin dashboard.
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Clinic App - Render based on current view
  const renderView = () => {
    switch (currentView) {
      case 'patients':
        return <PatientList onBack={() => handleNavigate('dashboard')} />;
      case 'appointments':
        return <AppointmentList onBack={() => handleNavigate('dashboard')} />;
      case 'billing':
        return <InvoiceList onBack={() => handleNavigate('dashboard')} />;
      case 'loyalty':
        return <LoyaltyDashboard />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <MainLayout currentView={currentView} onNavigate={handleNavigate}>
      {renderView()}

      {/* Admin Mode Toggle (Hidden Button) */}
      <button
        onClick={handleEnterAdminMode}
        className="fixed bottom-4 left-4 p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full shadow-lg transition opacity-20 hover:opacity-100 z-50"
        title="Platform Admin"
      >
        <Shield size={20} />
      </button>
    </MainLayout>
  );
};

// Main App Component with Providers
const App = () => {
  return (
    <AuthProvider>
      <TenantProvider>
        <AppRouter />
      </TenantProvider>
    </AuthProvider>
  );
};

export default App;