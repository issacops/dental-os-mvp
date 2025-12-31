import React from 'react';
import ClinicList from './components/ClinicList';
import { useTenant } from '../core/contexts/TenantContext';
import { Shield, ArrowLeft } from 'lucide-react';

interface AdminDashboardProps {
    onSelectClinic: (subdomain: string) => void;
    onExit: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onSelectClinic, onExit }) => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                                <Shield size={24} className="text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Platform Admin</h1>
                                <p className="text-sm text-gray-500">Manage all dental clinic tenants</p>
                            </div>
                        </div>

                        <button
                            onClick={onExit}
                            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                        >
                            <ArrowLeft size={20} />
                            Exit Admin
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ClinicList
                    onSelect={(clinic) => {
                        onSelectClinic(clinic.subdomain);
                    }}
                />
            </div>
        </div>
    );
};

export default AdminDashboard;
