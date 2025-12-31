import React, { useState, useEffect } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { getInvoices, InvoiceData } from '../../services/api/billing';
import { Plus, Receipt, Search, ChevronLeft, CreditCard, Clock, CheckCircle, XCircle, FileText } from 'lucide-react';
import InvoiceForm from './InvoiceForm';

interface InvoiceListProps {
    onBack: () => void;
}

interface Invoice extends InvoiceData {
    id: string;
    invoice_number: string;
    created_at: string;
    status: 'pending' | 'partial' | 'paid' | 'cancelled';
    patient?: { name: string; mobile: string };
    paid_amount: number;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ onBack }) => {
    const { currentClinic } = useTenant();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'paid'>('all');

    useEffect(() => {
        if (currentClinic) {
            loadInvoices();
        }
    }, [currentClinic, statusFilter]);

    const loadInvoices = async () => {
        if (!currentClinic) return;

        try {
            setLoading(true);
            const filters: any = {};
            if (statusFilter !== 'all') {
                filters.status = statusFilter;
            }

            const data = await getInvoices(currentClinic.id, filters);
            setInvoices(data);
        } catch (error) {
            console.error('Failed to load invoices:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatusBadge = ({ status }: { status: string }) => {
        const styles = {
            paid: 'bg-green-100 text-green-700 border-green-200',
            pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
            partial: 'bg-blue-100 text-blue-700 border-blue-200',
            cancelled: 'bg-red-100 text-red-700 border-red-200'
        };
        const icons = {
            paid: <CheckCircle size={12} />,
            pending: <Clock size={12} />,
            partial: <Clock size={12} />,
            cancelled: <XCircle size={12} />
        };

        const key = status as keyof typeof styles;

        return (
            <span className={`text-xs px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 font-medium ${styles[key] || styles.pending}`}>
                {icons[key]}
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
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
                        <h2 className="text-2xl font-bold text-gray-900">Billing & Invoices</h2>
                        <p className="text-sm text-gray-600">Manage invoices and payments</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                        className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                    </select>
                    <button
                        onClick={() => setShowForm(true)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-white transition hover:opacity-90 shadow-sm"
                        style={{ backgroundColor: currentClinic?.primary_color }}
                    >
                        <Plus size={20} />
                        New Invoice
                    </button>
                </div>
            </div>

            {/* List */}
            {loading ? (
                <div className="text-center py-12 text-gray-500">Loading invoices...</div>
            ) : invoices.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Receipt size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No invoices found</h3>
                    <p className="text-gray-500 mt-1 mb-6">Create your first invoice to get started.</p>
                    <button
                        onClick={() => setShowForm(true)}
                        className="text-blue-600 font-medium hover:underline"
                    >
                        Create Invoice
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {invoices.map((invoice) => (
                                <tr key={invoice.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">{invoice.invoice_number}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-gray-900">{invoice.patient?.name}</div>
                                        <div className="text-xs text-gray-500">{invoice.patient?.mobile}</div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-sm">
                                        {new Date(invoice.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-gray-900">₹{invoice.total_amount.toLocaleString()}</div>
                                        {invoice.status !== 'paid' && invoice.paid_amount > 0 && (
                                            <div className="text-xs text-green-600">Paid: ₹{invoice.paid_amount.toLocaleString()}</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <StatusBadge status={invoice.status} />
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showForm && (
                <InvoiceForm
                    onClose={() => setShowForm(false)}
                    onSuccess={() => {
                        setShowForm(false);
                        loadInvoices();
                    }}
                />
            )}
        </div>
    );
};

export default InvoiceList;
