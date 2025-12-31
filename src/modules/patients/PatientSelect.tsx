import React, { useState, useEffect } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { getPatients } from '../../services/api/patients';
import { Search, User, Check } from 'lucide-react';

interface Patient {
    id: string;
    name: string;
    mobile: string;
}

interface PatientSelectProps {
    onSelect: (patientId: string, patientName: string) => void;
    selectedPatientId?: string;
}

const PatientSelect: React.FC<PatientSelectProps> = ({ onSelect, selectedPatientId }) => {
    const { currentClinic } = useTenant();
    const [query, setQuery] = useState('');
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(false);
    const [debouncedQuery, setDebouncedQuery] = useState('');

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(query);
        }, 500);
        return () => clearTimeout(timer);
    }, [query]);

    // Fetch patients when query changes
    useEffect(() => {
        if (!currentClinic) return;

        const fetchPatients = async () => {
            setLoading(true);
            try {
                // If query is empty, allow getting recent patients (empty search)
                const data = await getPatients(currentClinic.id, debouncedQuery);
                setPatients(data);
            } catch (error) {
                console.error('Error fetching patients:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPatients();
    }, [debouncedQuery, currentClinic]);

    return (
        <div className="w-full">
            <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                    type="text"
                    placeholder="Search patient by name or mobile..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
            </div>

            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-gray-50">
                {loading ? (
                    <div className="p-4 text-center text-sm text-gray-500">Loading...</div>
                ) : patients.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">No patients found</div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {patients.map((patient) => (
                            <button
                                key={patient.id}
                                type="button"
                                onClick={() => onSelect(patient.id, patient.name)}
                                className={`w-full flex items-center justify-between p-3 hover:bg-white transition ${selectedPatientId === patient.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-1.5 bg-gray-200 rounded-full">
                                        <User size={14} className="text-gray-500" />
                                    </div>
                                    <div className="text-left">
                                        <div className="font-medium text-sm">{patient.name}</div>
                                        <div className="text-xs text-gray-500">{patient.mobile}</div>
                                    </div>
                                </div>
                                {selectedPatientId === patient.id && (
                                    <Check size={16} className="text-blue-600" />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientSelect;
