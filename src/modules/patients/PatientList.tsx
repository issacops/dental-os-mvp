import React, { useState, useEffect } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { getPatients } from '../../services/api/patients';
import { Users, Search, Plus, Phone, Mail, Award } from 'lucide-react';
import PatientForm from './PatientForm';

interface Patient {
    id: string;
    name: string;
    mobile: string;
    email?: string;
    current_tier: 'MEMBER' | 'GOLD' | 'PLATINUM';
    lifetime_spend: number;
    last_visit?: string;
}

interface PatientListProps {
    onBack: () => void;
}

import PatientProfile from './PatientProfile';

const PatientList: React.FC<PatientListProps> = ({ onBack }) => {
    const { currentClinic } = useTenant();
    const [patients, setPatients] = useState<Patient[]>([]);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (currentClinic) {
            loadPatients();
        }
    }, [currentClinic]);

    const loadPatients = async () => {
        if (!currentClinic) return;

        try {
            setLoading(true);
            const data = await getPatients(currentClinic.id, searchQuery);
            setPatients(data);
        } catch (error) {
            console.error('Failed to load patients:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        loadPatients();
    };

    const getTierColor = (tier: string) => {
        switch (tier) {
            case 'PLATINUM':
                return 'bg-purple-100 text-purple-700 border-purple-300';
            case 'GOLD':
                return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    };

    const getTierIcon = (tier: string) => {
        switch (tier) {
            case 'PLATINUM':
                return '💎';
            case 'GOLD':
                return '⭐';
            default:
                return '👤';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading patients...</div>
            </div>
        );
    }

    if (selectedPatient) {
        return (
            <PatientProfile
                patient={selectedPatient}
                onBack={() => setSelectedPatient(null)}
            />
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        ←
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Patient Management</h2>
                        <p className="text-sm text-gray-600">{patients.length} patients</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition hover:opacity-90"
                    style={{ backgroundColor: currentClinic?.primary_color }}
                >
                    <Plus size={20} />
                    Add Patient
                </button>
            </div>

            {/* Search */}
            <div className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search by name, mobile, or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <button
                        onClick={handleSearch}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                    >
                        Search
                    </button>
                </div>
            </div>

            {/* Patient List */}
            <div className="grid grid-cols-1 gap-4">
                {patients.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                        <Users size={48} className="mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-600">
                            {searchQuery ? 'No patients found' : 'No patients yet. Add your first patient to get started.'}
                        </p>
                    </div>
                ) : (
                    patients.map((patient) => (
                        <div
                            key={patient.id}
                            onClick={() => setSelectedPatient(patient)}
                            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition cursor-pointer"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {patient.name}
                                        </h3>
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full border ${getTierColor(patient.current_tier)}`}
                                        >
                                            {getTierIcon(patient.current_tier)} {patient.current_tier}
                                        </span>
                                    </div>

                                    <div className="space-y-1 text-sm text-gray-600">
                                        <div className="flex items-center gap-2">
                                            <Phone size={14} />
                                            <span>{patient.mobile}</span>
                                        </div>
                                        {patient.email && (
                                            <div className="flex items-center gap-2">
                                                <Mail size={14} />
                                                <span>{patient.email}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="text-sm text-gray-600 mb-1">Lifetime Spend</div>
                                    <div className="text-lg font-bold text-gray-900">
                                        ₹{patient.lifetime_spend?.toLocaleString('en-IN') || 0}
                                    </div>
                                    {patient.last_visit && (
                                        <div className="text-xs text-gray-500 mt-1">
                                            Last visit: {new Date(patient.last_visit).toLocaleDateString('en-IN')}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Patient Form Modal */}
            {showForm && (
                <PatientForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => {
                        setShowForm(false);
                        loadPatients();
                    }}
                />
            )}
        </div>
    );
};

export default PatientList;
