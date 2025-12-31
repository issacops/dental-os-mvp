import React, { useState, useEffect } from 'react';
import { Users, Calendar, Receipt, Wallet, TrendingUp, Activity, Clock, IndianRupee } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { getPatients } from '../../services/api/patients';
import { getAppointments } from '../../services/api/appointments';
import { getInvoices } from '../../services/api/billing';

interface DashboardProps {
    onNavigate: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
    const { currentClinic, hasFeature } = useTenant();
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayAppointments: 0,
        pendingInvoices: 0
    });

    useEffect(() => {
        if (!currentClinic) return;

        const loadStats = async () => {
            try {
                const [patients, appointments, invoices] = await Promise.all([
                    getPatients(currentClinic.id),
                    getAppointments(currentClinic.id, {
                        start_date: new Date().toISOString().split('T')[0] // Today onwards
                    }),
                    getInvoices(currentClinic.id, { status: 'pending' })
                ]);

                // Filter appointments for just today
                const today = new Date().toDateString();
                const todayCount = appointments.filter(a => new Date(a.scheduled_at).toDateString() === today).length;

                setStats({
                    totalPatients: patients.length,
                    todayAppointments: todayCount,
                    pendingInvoices: invoices.length
                });
            } catch (error) {
                console.error('Error loading dashboard stats:', error);
            }
        };

        loadStats();
    }, [currentClinic]);

    const modules = [
        {
            id: 'patients',
            name: 'Patient Management',
            icon: Users,
            description: 'View and manage patient records',
            color: 'from-blue-500 to-blue-600',
            enabled: true,
        },
        {
            id: 'appointments',
            name: 'Appointments',
            icon: Calendar,
            description: 'Schedule and manage appointments',
            color: 'from-purple-500 to-purple-600',
            enabled: hasFeature('appointments_enabled'),
        },
        {
            id: 'billing',
            name: 'Billing & Invoices',
            icon: Receipt,
            description: 'Create invoices and manage payments',
            color: 'from-green-500 to-green-600',
            enabled: hasFeature('billing_enabled'),
        },
        {
            id: 'loyalty',
            name: 'Loyalty Program',
            icon: Wallet,
            description: 'Manage patient rewards and points',
            color: 'from-yellow-500 to-orange-600',
            enabled: hasFeature('loyalty_enabled'),
        },
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-start justify-between">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            Welcome to {currentClinic?.name}
                        </h2>
                        <p className="text-gray-600">
                            Practice Management Dashboard
                        </p>
                    </div>
                    <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center text-white"
                        style={{ backgroundColor: currentClinic?.primary_color }}
                    >
                        <TrendingUp size={32} />
                    </div>
                </div>
            </div>

            {/* Quick Stats Rows */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
                        <Users size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Total Patients</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalPatients}</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Appointments Today</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.todayAppointments}</p>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center gap-4">
                    <div className="p-3 bg-red-50 text-red-600 rounded-full">
                        <IndianRupee size={24} />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 font-medium">Pending Invoices</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.pendingInvoices}</p>
                    </div>
                </div>
            </div>

            {/* Modules Grid */}
            <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Access</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {modules.map((module) => {
                        const Icon = module.icon;

                        if (!module.enabled) {
                            return (
                                <div
                                    key={module.id}
                                    className="bg-gray-50 rounded-xl p-6 border-2 border-dashed border-gray-300 opacity-60"
                                >
                                    <div className="flex flex-col items-center text-center">
                                        <div className="w-14 h-14 rounded-lg bg-gray-200 flex items-center justify-center mb-4">
                                            <Icon size={28} className="text-gray-400" />
                                        </div>
                                        <h4 className="font-semibold text-gray-500 mb-1">
                                            {module.name}
                                        </h4>
                                        <p className="text-xs text-gray-400 mb-3">
                                            Not enabled for this clinic
                                        </p>
                                    </div>
                                </div>
                            );
                        }

                        return (
                            <button
                                key={module.id}
                                onClick={() => onNavigate(module.id)}
                                className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all duration-200 hover:-translate-y-1 text-left group"
                            >
                                <div
                                    className={`w-14 h-14 rounded-lg bg-gradient-to-br ${module.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                                >
                                    <Icon size={28} className="text-white" />
                                </div>
                                <h4 className="font-semibold text-gray-900 mb-1">
                                    {module.name}
                                </h4>
                                <p className="text-sm text-gray-600">
                                    {module.description}
                                </p>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
