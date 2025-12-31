import React, { useState } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { createAppointment } from '../../services/api/appointments';
import { X, Calendar, Clock, FileText, AlertCircle, Stethoscope } from 'lucide-react';
import PatientSelect from '../patients/PatientSelect';

interface AppointmentFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

const AppointmentForm: React.FC<AppointmentFormProps> = ({ onClose, onSuccess }) => {
    const { currentClinic } = useTenant();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [selectedPatientId, setSelectedPatientId] = useState<string>('');
    const [selectedPatientName, setSelectedPatientName] = useState<string>('');

    const [formData, setFormData] = useState({
        appointmentDate: '',
        appointmentTime: '',
        duration: 30,
        treatmentType: 'Consultation',
        notes: '',
    });

    const treatmentTypes = [
        'Consultation',
        'Cleaning / Scaling',
        'Filling / Restoration',
        'Root Canal',
        'Extraction',
        'Crowns / Bridges',
        'Whitening',
        'Braces / Aligners',
        'Implants',
        'Other'
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentClinic) {
            setError('No clinic selected');
            return;
        }

        if (!selectedPatientId) {
            setError('Please select a patient');
            return;
        }

        if (!formData.appointmentDate || !formData.appointmentTime) {
            setError('Please select date and time');
            return;
        }

        setLoading(true);
        setError(null);

        // Combine date and time to ISO string
        const scheduledAt = new Date(`${formData.appointmentDate}T${formData.appointmentTime}`).toISOString();

        try {
            await createAppointment(currentClinic.id, {
                patient_id: selectedPatientId,
                scheduled_at: scheduledAt,
                duration_minutes: formData.duration,
                treatment_type: formData.treatmentType,
                notes: formData.notes,
            });

            onSuccess();
        } catch (err: any) {
            console.error('Error creating appointment:', err);
            setError(err.message || 'Failed to create appointment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-900">New Appointment</h3>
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

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Patient Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Select Patient <span className="text-red-500">*</span>
                        </label>
                        {selectedPatientName ? (
                            <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                                <span className="font-medium">{selectedPatientName}</span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedPatientId('');
                                        setSelectedPatientName('');
                                    }}
                                    className="text-xs bg-white border border-blue-200 px-2 py-1 rounded hover:bg-gray-50"
                                >
                                    Change
                                </button>
                            </div>
                        ) : (
                            <PatientSelect
                                onSelect={(id, name) => {
                                    setSelectedPatientId(id);
                                    setSelectedPatientName(name);
                                }}
                            />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Date <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                                <Calendar size={18} className="text-gray-400" />
                                <input
                                    type="date"
                                    required
                                    value={formData.appointmentDate}
                                    onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                        </div>

                        {/* Time */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Time <span className="text-red-500">*</span>
                            </label>
                            <div className="flex items-center gap-2">
                                <Clock size={18} className="text-gray-400" />
                                <input
                                    type="time"
                                    required
                                    value={formData.appointmentTime}
                                    onChange={(e) => setFormData({ ...formData, appointmentTime: e.target.value })}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Duration */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                            <select
                                value={formData.duration}
                                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                            >
                                <option value={15}>15 mins</option>
                                <option value={30}>30 mins</option>
                                <option value={45}>45 mins</option>
                                <option value={60}>1 hour</option>
                                <option value={90}>1.5 hours</option>
                                <option value={120}>2 hours</option>
                            </select>
                        </div>

                        {/* Treatment Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Treatment Type</label>
                            <div className="flex items-center gap-2">
                                <Stethoscope size={18} className="text-gray-400" />
                                <select
                                    value={formData.treatmentType}
                                    onChange={(e) => setFormData({ ...formData, treatmentType: e.target.value })}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                                >
                                    {treatmentTypes.map(type => (
                                        <option key={type} value={type}>{type}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                        <textarea
                            rows={3}
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                            placeholder="Reason for visit, symptoms, etc."
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50 font-medium"
                            style={{ backgroundColor: currentClinic?.primary_color }}
                        >
                            {loading ? 'Booking...' : 'Book Appointment'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AppointmentForm;
