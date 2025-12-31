import React, { useState, useEffect } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { getAppointments, AppointmentData } from '../../services/api/appointments';
import { Plus, Calendar, Clock, User, Stethoscope, ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import AppointmentForm from './AppointmentForm';

interface AppointmentListProps {
    onBack: () => void;
}

// Extended interface with potential joined data
interface Appointment extends AppointmentData {
    id: string;
    patient?: { name: string; mobile: string };
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
}

const AppointmentList: React.FC<AppointmentListProps> = ({ onBack }) => {
    const { currentClinic } = useTenant();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [view, setView] = useState<'upcoming' | 'all'>('upcoming');

    useEffect(() => {
        if (currentClinic) {
            loadAppointments();
        }
    }, [currentClinic, view]);

    const loadAppointments = async () => {
        if (!currentClinic) return;

        try {
            setLoading(true);
            const today = new Date().toISOString();

            const filters = view === 'upcoming'
                ? { start_date: today }
                : {};

            const data = await getAppointments(currentClinic.id, filters);
            setAppointments(data);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatusBadge = ({ status }: { status: string }) => {
        const styles = {
            scheduled: 'bg-blue-100 text-blue-700',
            confirmed: 'bg-green-100 text-green-700',
            completed: 'bg-gray-100 text-gray-700',
            cancelled: 'bg-red-100 text-red-700',
            'no-show': 'bg-orange-100 text-orange-700'
        };
        const label = status.charAt(0).toUpperCase() + status.slice(1);
        return (
            <span className={`text-xs px-2 py-1 rounded-full ${styles[status as keyof typeof styles] || styles.scheduled}`}>
                {label}
            </span>
        );
    };

    const formatDateTime = (isoString: string) => {
        const date = new Date(isoString);
        return {
            date: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
            time: date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        };
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                    >
                        <ChevronLeft size={24} className="text-gray-600" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Appointments</h2>
                        <p className="text-sm text-gray-600">
                            {view === 'upcoming' ? 'Upcoming Schedule' : 'All History'}
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <div className="bg-gray-100 p-1 rounded-lg flex text-sm">
                        <button
                            onClick={() => setView('upcoming')}
                            className={`px-3 py-1.5 rounded-md transition ${view === 'upcoming' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Upcoming
                        </button>
                        <button
                            onClick={() => setView('all')}
                            className={`px-3 py-1.5 rounded-md transition ${view === 'all' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            History
                        </button>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition hover:opacity-90 shadow-sm"
                        style={{ backgroundColor: currentClinic?.primary_color }}
                    >
                        <Plus size={20} />
                        New Appointment
                    </button>
                </div>
            </div>

            {/* List */}
            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading schedule...</div>
            ) : appointments.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Calendar size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No appointments found</h3>
                    <p className="text-gray-500 mt-1 mb-6">Your schedule is clear for this view.</p>
                    <button
                        onClick={() => setShowForm(true)}
                        className="text-blue-600 font-medium hover:underline"
                    >
                        Book an appointment now
                    </button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {appointments.map((apt) => {
                        const { date, time } = formatDateTime(apt.scheduled_at);
                        return (
                            <div key={apt.id} className="bg-white p-5 rounded-xl border border-gray-200 hover:shadow-md transition flex flex-col md:flex-row md:items-center gap-4">
                                {/* Date/Time Box */}
                                <div className="flex-shrink-0 flex md:flex-col items-center gap-3 md:gap-1 min-w-[100px] md:text-center text-gray-700 border-b md:border-b-0 md:border-r border-gray-100 pb-3 md:pb-0 md:pr-4">
                                    <div className="text-xs font-bold uppercase tracking-wide text-gray-400">{new Date(apt.scheduled_at).getFullYear()}</div>
                                    <div className="font-bold text-xl leading-none text-gray-900">{date.split(',')[0]}</div>
                                    <div className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{time}</div>
                                </div>

                                {/* Details */}
                                <div className="flex-1 space-y-2">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-bold text-lg text-gray-900">{apt.patient?.name}</h4>
                                            <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                                <div className="flex items-center gap-1.5">
                                                    <Stethoscope size={14} />
                                                    <span>{apt.treatment_type || 'Consultation'}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock size={14} />
                                                    <span>{apt.duration_minutes} min</span>
                                                </div>
                                            </div>
                                        </div>
                                        <StatusBadge status={apt.status} />
                                    </div>

                                    {apt.notes && (
                                        <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded border border-gray-100">
                                            <span className="font-medium text-xs text-gray-400 uppercase mr-2">Note:</span>
                                            {apt.notes}
                                        </div>
                                    )}
                                </div>

                                {/* Actions (Placeholder for now) */}
                                <div className="flex md:flex-col gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-3 md:pt-0 md:pl-4">
                                    {/* Future actions: Edit, Cancel, Complete */}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal */}
            {showForm && (
                <AppointmentForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => {
                        setShowForm(false);
                        loadAppointments();
                    }}
                />
            )}
        </div>
    );
};

export default AppointmentList;
