import React from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { User, Phone, Mail, Calendar, MapPin, Activity, AlertCircle, Pill, Trophy, ArrowLeft } from 'lucide-react';

interface Patient {
    id: string;
    name: string;
    mobile: string;
    email?: string;
    date_of_birth?: string;
    gender?: string;
    address?: string;
    emergency_contact?: string;
    medical_conditions?: string[];
    allergies?: string[];
    current_medications?: string[];
    current_tier: 'MEMBER' | 'GOLD' | 'PLATINUM';
    lifetime_spend: number;
    points_balance: number;
    joining_date: string;
}

interface PatientProfileProps {
    patient: Patient;
    onBack: () => void;
}

const PatientProfile: React.FC<PatientProfileProps> = ({ patient, onBack }) => {
    const { currentClinic } = useTenant();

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

    return (
        <div className="space-y-6">
            {/* Header / Navigation */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onBack}
                    className="p-2 hover:bg-gray-100 rounded-lg transition"
                >
                    <ArrowLeft size={24} className="text-gray-600" />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{patient.name}</h2>
                    <p className="text-sm text-gray-600">Patient ID: {patient.id.slice(0, 8)}</p>
                </div>
                <div className="ml-auto flex items-center gap-3">
                    <div className={`px-3 py-1 rounded-full border text-sm font-medium flex items-center gap-2 ${getTierColor(patient.current_tier)}`}>
                        <Trophy size={16} />
                        {patient.current_tier}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Personal Info & Contact */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <User size={20} className="text-gray-500" />
                            Personal Details
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Contact</label>
                                <div className="mt-2 space-y-2">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <Phone size={16} className="text-gray-400" />
                                        <span>{patient.mobile}</span>
                                    </div>
                                    {patient.email && (
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <Mail size={16} className="text-gray-400" />
                                            <span>{patient.email}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Demographics</label>
                                <div className="mt-2 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Gender</span>
                                        <span className="font-medium text-gray-900">{patient.gender || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">DOB</span>
                                        <span className="font-medium text-gray-900">
                                            {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {patient.address && (
                                <div className="pt-4 border-t border-gray-100">
                                    <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Address</label>
                                    <div className="mt-2 flex items-start gap-2 text-gray-700 text-sm">
                                        <MapPin size={16} className="text-gray-400 mt-0.5" />
                                        <span>{patient.address}</span>
                                    </div>
                                </div>
                            )}

                            {patient.emergency_contact && (
                                <div className="pt-4 border-t border-gray-100">
                                    <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Emergency Contact</label>
                                    <div className="mt-2 flex items-center gap-2 text-red-600 font-medium">
                                        <Phone size={16} />
                                        <span>{patient.emergency_contact}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Loyalty Summary */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                        <div className="flex items-center gap-2 mb-2">
                            <Trophy className="text-indigo-200" size={20} />
                            <h3 className="font-semibold">Loyalty Status</h3>
                        </div>
                        <div className="mt-4 flex justify-between items-end">
                            <div>
                                <p className="text-indigo-100 text-sm">Category</p>
                                <p className="text-2xl font-bold">{patient.current_tier}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-indigo-100 text-sm">Points Balance</p>
                                <p className="text-2xl font-bold">{patient.points_balance || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Medical History & Activity */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Medical History Card */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                            <Activity size={20} className="text-red-500" />
                            Medical History
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Conditions */}
                            <div className="space-y-3">
                                <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <Activity size={16} className="text-blue-500" />
                                    Conditions
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {patient.medical_conditions && patient.medical_conditions.length > 0 ? (
                                        patient.medical_conditions.map((condition, i) => (
                                            <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm border border-blue-100">
                                                {condition}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm text-gray-400 italic">No conditions recorded</span>
                                    )}
                                </div>
                            </div>

                            {/* Allergies */}
                            <div className="space-y-3">
                                <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <AlertCircle size={16} className="text-red-500" />
                                    Allergies
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {patient.allergies && patient.allergies.length > 0 ? (
                                        patient.allergies.map((allergy, i) => (
                                            <span key={i} className="px-3 py-1 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100">
                                                {allergy}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm text-gray-400 italic">No known allergies</span>
                                    )}
                                </div>
                            </div>

                            {/* Medications */}
                            <div className="md:col-span-2 pt-4 border-t border-gray-100">
                                <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-3">
                                    <Pill size={16} className="text-green-500" />
                                    Current Medications
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {patient.current_medications && patient.current_medications.length > 0 ? (
                                        patient.current_medications.map((med, i) => (
                                            <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-lg text-sm border border-green-100">
                                                {med}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-sm text-gray-400 italic">No active medications</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Placeholder for Appointments/Timeline */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <Calendar size={20} className="text-gray-500" />
                            Recent Activity
                        </h3>
                        <div className="text-center py-8 text-gray-500">
                            <p>Appointment history coming soon...</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientProfile;
