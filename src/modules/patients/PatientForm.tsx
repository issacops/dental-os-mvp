import React, { useState } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { createPatient } from '../../services/api/patients';
import { X, User, Phone, Mail, Calendar, MapPin, AlertCircle } from 'lucide-react';

interface PatientFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

const PatientForm: React.FC<PatientFormProps> = ({ onClose, onSuccess }) => {
    const { currentClinic } = useTenant();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        mobile: '',
        email: '',
        date_of_birth: '',
        gender: '',
        address: '',
        emergency_contact: '',
        medical_conditions: [] as string[],
        allergies: [] as string[],
        current_medications: [] as string[],
    });

    const [medicalInput, setMedicalInput] = useState('');
    const [allergyInput, setAllergyInput] = useState('');
    const [medicationInput, setMedicationInput] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentClinic) {
            setError('No clinic selected');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await createPatient(currentClinic.id, {
                name: formData.name,
                mobile: formData.mobile,
                email: formData.email || undefined,
                date_of_birth: formData.date_of_birth || undefined,
                gender: formData.gender || undefined,
                address: formData.address || undefined,
                emergency_contact: formData.emergency_contact || undefined,
                medical_conditions: formData.medical_conditions.length > 0 ? formData.medical_conditions : undefined,
                allergies: formData.allergies.length > 0 ? formData.allergies : undefined,
                current_medications: formData.current_medications.length > 0 ? formData.current_medications : undefined,
            });

            onSuccess();
        } catch (err: any) {
            console.error('Error creating patient:', err);
            setError(err.message || 'Failed to create patient');
        } finally {
            setLoading(false);
        }
    };

    const addMedicalCondition = () => {
        if (medicalInput.trim()) {
            setFormData({
                ...formData,
                medical_conditions: [...formData.medical_conditions, medicalInput.trim()]
            });
            setMedicalInput('');
        }
    };

    const addAllergy = () => {
        if (allergyInput.trim()) {
            setFormData({
                ...formData,
                allergies: [...formData.allergies, allergyInput.trim()]
            });
            setAllergyInput('');
        }
    };

    const addMedication = () => {
        if (medicationInput.trim()) {
            setFormData({
                ...formData,
                current_medications: [...formData.current_medications, medicationInput.trim()]
            });
            setMedicationInput('');
        }
    };

    const removeItem = (array: string[], index: number, key: 'medical_conditions' | 'allergies' | 'current_medications') => {
        setFormData({
            ...formData,
            [key]: array.filter((_, i) => i !== index)
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-xl max-w-4xl w-full p-6 my-8">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-900">Add New Patient</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                        <AlertCircle size={20} className="text-red-600 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-red-800">Error</p>
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <User size={20} className="text-gray-600" />
                            Basic Information
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Full Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Mobile Number <span className="text-red-500">*</span>
                                </label>
                                <div className="flex items-center gap-2">
                                    <Phone size={18} className="text-gray-400" />
                                    <input
                                        type="tel"
                                        required
                                        value={formData.mobile}
                                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="9876543210"
                                        pattern="[0-9]{10}"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <div className="flex items-center gap-2">
                                    <Mail size={18} className="text-gray-400" />
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="john@example.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <div className="flex items-center gap-2">
                                    <Calendar size={18} className="text-gray-400" />
                                    <input
                                        type="date"
                                        value={formData.date_of_birth}
                                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                <select
                                    value={formData.gender}
                                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Emergency Contact</label>
                                <input
                                    type="tel"
                                    value={formData.emergency_contact}
                                    onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="9876543210"
                                />
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                            <div className="flex items-start gap-2">
                                <MapPin size={18} className="text-gray-400 mt-2" />
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    rows={2}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Street, City, State, PIN"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Medical Information */}
                    <div>
                        <h4 className="text-lg font-semibold text-gray-900 mb-4">Medical Information</h4>

                        <div className="space-y-4">
                            {/* Medical Conditions */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={medicalInput}
                                        onChange={(e) => setMedicalInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMedicalCondition())}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., Diabetes, Hypertension"
                                    />
                                    <button
                                        type="button"
                                        onClick={addMedicalCondition}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                    >
                                        Add
                                    </button>
                                </div>
                                {formData.medical_conditions.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {formData.medical_conditions.map((condition, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                            >
                                                {condition}
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(formData.medical_conditions, index, 'medical_conditions')}
                                                    className="hover:text-blue-900"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Allergies */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={allergyInput}
                                        onChange={(e) => setAllergyInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAllergy())}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., Penicillin, Latex"
                                    />
                                    <button
                                        type="button"
                                        onClick={addAllergy}
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                                    >
                                        Add
                                    </button>
                                </div>
                                {formData.allergies.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {formData.allergies.map((allergy, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                                            >
                                                {allergy}
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(formData.allergies, index, 'allergies')}
                                                    className="hover:text-red-900"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Current Medications */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Medications</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={medicationInput}
                                        onChange={(e) => setMedicationInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMedication())}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., Aspirin 100mg daily"
                                    />
                                    <button
                                        type="button"
                                        onClick={addMedication}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                                    >
                                        Add
                                    </button>
                                </div>
                                {formData.current_medications.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {formData.current_medications.map((medication, index) => (
                                            <span
                                                key={index}
                                                className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                                            >
                                                {medication}
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(formData.current_medications, index, 'current_medications')}
                                                    className="hover:text-green-900"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
                            style={{ backgroundColor: currentClinic?.primary_color }}
                        >
                            {loading ? 'Creating...' : 'Create Patient'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PatientForm;
