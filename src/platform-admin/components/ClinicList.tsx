import React, { useState, useEffect } from 'react';
import { Clinic } from '../../core/types/tenant';
import { supabase } from '../../services/api/client';
import { Building2, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';

interface ClinicListProps {
    onSelect?: (clinic: Clinic) => void;
}

const ClinicList: React.FC<ClinicListProps> = ({ onSelect }) => {
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);

    useEffect(() => {
        loadClinics();
    }, []);

    const loadClinics = async () => {
        try {
            const { data, error } = await supabase
                .from('clinics')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setClinics(data || []);
        } catch (error) {
            console.error('Error loading clinics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this clinic? All data will be lost.')) return;

        try {
            const { error } = await supabase.from('clinics').delete().eq('id', id);
            if (error) throw error;
            await loadClinics();
        } catch (error) {
            console.error('Error deleting clinic:', error);
            alert('Failed to delete clinic');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Loading clinics...</div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Dental Clinics</h2>
                <button
                    onClick={() => setShowCreateForm(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                    <Plus size={20} />
                    Add New Clinic
                </button>
            </div>

            {showCreateForm && (
                <ClinicCreator
                    onClose={() => setShowCreateForm(false)}
                    onSuccess={() => {
                        setShowCreateForm(false);
                        loadClinics();
                    }}
                />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clinics.map((clinic) => (
                    <div
                        key={clinic.id}
                        className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition cursor-pointer"
                        onClick={() => onSelect?.(clinic)}
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                {clinic.logo_url ? (
                                    <img src={clinic.logo_url} alt={clinic.name} className="w-12 h-12 rounded-lg object-cover" />
                                ) : (
                                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                                        <Building2 size={24} className="text-white" />
                                    </div>
                                )}
                                <div>
                                    <h3 className="font-semibold text-gray-900">{clinic.name}</h3>
                                    <p className="text-sm text-gray-500">{clinic.subdomain}.app</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-4 h-4 rounded-full border border-gray-300"
                                    style={{ backgroundColor: clinic.primary_color }}
                                />
                                <span className="text-sm text-gray-600">Primary: {clinic.primary_color}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                    {clinic.subscription_tier}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                            {clinic.features.loyalty_enabled && (
                                <div className="flex items-center gap-1 text-green-600">
                                    <CheckCircle size={14} />
                                    <span>Loyalty</span>
                                </div>
                            )}
                            {clinic.features.appointments_enabled && (
                                <div className="flex items-center gap-1 text-green-600">
                                    <CheckCircle size={14} />
                                    <span>Appointments</span>
                                </div>
                            )}
                            {clinic.features.billing_enabled && (
                                <div className="flex items-center gap-1 text-green-600">
                                    <CheckCircle size={14} />
                                    <span>Billing</span>
                                </div>
                            )}
                            {!clinic.features.inventory_enabled && (
                                <div className="flex items-center gap-1 text-gray-400">
                                    <XCircle size={14} />
                                    <span>Inventory</span>
                                </div>
                            )}
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(clinic.id);
                                }}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {clinics.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    <Building2 size={48} className="mx-auto mb-4 opacity-50" />
                    <p>No clinics yet. Create your first clinic to get started.</p>
                </div>
            )}
        </div>
    );
};

// ClinicCreator Component
interface ClinicCreatorProps {
    onClose: () => void;
    onSuccess: () => void;
}

const ClinicCreator: React.FC<ClinicCreatorProps> = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        name: '',
        subdomain: '',
        primary_color: '#0ea5e9',
        secondary_color: '#eab308',
        font_family: 'Plus Jakarta Sans',
        contact_phone: '',
        contact_email: '',
        subscription_tier: 'basic',
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase.from('clinics').insert([
                {
                    ...formData,
                    features: {
                        loyalty_enabled: true,
                        appointments_enabled: true,
                        billing_enabled: true,
                        inventory_enabled: false,
                    },
                },
            ]);

            if (error) throw error;
            onSuccess();
        } catch (error: any) {
            console.error('Error creating clinic:', error);
            alert(error.message || 'Failed to create clinic');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
                <h3 className="text-2xl font-bold mb-6">Create New Clinic</h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Clinic Name *</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="ABC Dental Clinic"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subdomain *</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="text"
                                    required
                                    value={formData.subdomain}
                                    onChange={(e) =>
                                        setFormData({ ...formData, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })
                                    }
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="abc-dental"
                                />
                                <span className="text-gray-500">.app</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
                            <input
                                type="color"
                                value={formData.primary_color}
                                onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                                className="w-full h-12 rounded-lg border border-gray-300 cursor-pointer"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Secondary Color</label>
                            <input
                                type="color"
                                value={formData.secondary_color}
                                onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                                className="w-full h-12 rounded-lg border border-gray-300 cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                            <input
                                type="tel"
                                value={formData.contact_phone}
                                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="9876543210"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                            <input
                                type="email"
                                value={formData.contact_email}
                                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder="contact@clinic.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Tier</label>
                        <select
                            value={formData.subscription_tier}
                            onChange={(e) => setFormData({ ...formData, subscription_tier: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="basic">Basic</option>
                            <option value="pro">Pro</option>
                            <option value="enterprise">Enterprise</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
                        >
                            {loading ? 'Creating...' : 'Create Clinic'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ClinicList;
