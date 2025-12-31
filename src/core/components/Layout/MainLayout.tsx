import React, { ReactNode, useEffect, useState } from 'react';
import { useTenant } from '../../contexts/TenantContext';
import { BrandingService } from '../../../services/brandingService';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from './Sidebar';

interface MainLayoutProps {
    children: ReactNode;
    currentView: string;
    onNavigate: (view: string) => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, currentView, onNavigate }) => {
    const { currentClinic } = useTenant();
    const { user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        if (currentClinic) {
            BrandingService.applyBranding(currentClinic);
        }
    }, [currentClinic]);

    if (!currentClinic) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-50">
                <div className="text-gray-500">Loading clinic...</div>
            </div>
        );
    }

    return (
        <div className="h-screen flex bg-gray-50 overflow-hidden">
            {/* Sidebar (Responsive) */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                currentView={currentView}
                onNavigate={onNavigate}
            />

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 shadow-sm z-10 flex-shrink-0">
                    <div className="px-4 sm:px-6 lg:px-8 py-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setSidebarOpen(true)}
                                    className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition -ml-2"
                                >
                                    <Menu size={24} />
                                </button>

                                {currentClinic.logo_url ? (
                                    <img
                                        src={currentClinic.logo_url}
                                        alt={currentClinic.name}
                                        className="h-8 w-auto object-contain"
                                    />
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <div
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                                            style={{ backgroundColor: currentClinic.primary_color }}
                                        >
                                            {currentClinic.name.charAt(0)}
                                        </div>
                                        <h1 className="text-lg font-bold text-gray-900 hidden sm:block truncate max-w-[200px]">
                                            {currentClinic.name}
                                        </h1>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
                                    <Bell size={20} />
                                </button>

                                {user && (
                                    <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-medium text-sm">
                                            {user.name.charAt(0)}
                                        </div>
                                        <div className="text-sm hidden sm:block">
                                            <p className="font-medium text-gray-900">{user.name}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-auto relative">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
