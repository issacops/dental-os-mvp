import React, { useState } from 'react';
import { useTenant } from '../../core/contexts/TenantContext';
import { createInvoice, InvoiceLineItem } from '../../services/api/billing';
import { X, Plus, Trash, User, Calculator, AlertCircle, Save } from 'lucide-react';
import PatientSelect from '../patients/PatientSelect';

interface InvoiceFormProps {
    onClose: () => void;
    onSuccess: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onClose, onSuccess }) => {
    const { currentClinic } = useTenant();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [selectedPatientId, setSelectedPatientId] = useState<string>('');
    const [selectedPatientName, setSelectedPatientName] = useState<string>('');

    const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
        { description: '', quantity: 1, unit_price: 0, total: 0 }
    ]);

    const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

    const updateLineItem = (index: number, field: keyof InvoiceLineItem, value: any) => {
        const newItems = [...lineItems];
        const item = { ...newItems[index], [field]: value };

        // Recalculate total for this item
        if (field === 'quantity' || field === 'unit_price') {
            const qty = field === 'quantity' ? parseFloat(value) || 0 : item.quantity;
            const price = field === 'unit_price' ? parseFloat(value) || 0 : item.unit_price;
            item.total = qty * price;
        }

        newItems[index] = item;
        setLineItems(newItems);
    };

    const addLineItem = () => {
        setLineItems([
            ...lineItems,
            { description: '', quantity: 1, unit_price: 0, total: 0 }
        ]);
    };

    const removeLineItem = (index: number) => {
        if (lineItems.length > 1) {
            setLineItems(lineItems.filter((_, i) => i !== index));
        }
    };

    const calculateTotal = () => {
        return lineItems.reduce((sum, item) => sum + item.total, 0);
    };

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

        const validItems = lineItems.filter(item => item.description.trim() !== '');
        if (validItems.length === 0) {
            setError('Please add at least one line item');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await createInvoice(currentClinic.id, {
                patient_id: selectedPatientId,
                total_amount: calculateTotal(),
                line_items: validItems,
                due_date: dueDate,
            });

            onSuccess();
        } catch (err: any) {
            console.error('Error creating invoice:', err);
            setError(err.message || 'Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-900">Create Invoice</h3>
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
                    {/* Patient Selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Bill To <span className="text-red-500">*</span>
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

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Due Date
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Line Items */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-gray-700">Line Items</label>
                        </div>

                        <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 space-y-3">
                            {lineItems.map((item, index) => (
                                <div key={index} className="flex gap-3 items-start">
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            placeholder="Description"
                                            value={item.description}
                                            onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                                        />
                                    </div>
                                    <div className="w-20">
                                        <input
                                            type="number"
                                            placeholder="Qty"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-center"
                                        />
                                    </div>
                                    <div className="w-28">
                                        <input
                                            type="number"
                                            placeholder="Price"
                                            min="0"
                                            value={item.unit_price}
                                            onChange={(e) => updateLineItem(index, 'unit_price', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-right"
                                        />
                                    </div>
                                    <div className="w-24 pt-2 text-right font-medium text-gray-700 text-sm">
                                        ₹{item.total.toLocaleString()}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeLineItem(index)}
                                        disabled={lineItems.length === 1}
                                        className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30 transition"
                                    >
                                        <Trash size={18} />
                                    </button>
                                </div>
                            ))}

                            <button
                                type="button"
                                onClick={addLineItem}
                                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium px-1"
                            >
                                <Plus size={16} />
                                Add Item
                            </button>
                        </div>
                    </div>

                    {/* Totals */}
                    <div className="flex justify-end gap-12 pt-4 border-t border-gray-200">
                        <div className="text-right">
                            <p className="text-sm text-gray-500 mb-1">Subtotal</p>
                            <p className="text-2xl font-bold text-gray-900">₹{calculateTotal().toLocaleString()}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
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
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50 font-medium flex items-center gap-2"
                            style={{ backgroundColor: currentClinic?.primary_color }}
                        >
                            <Save size={18} />
                            {loading ? 'Creating...' : 'Create Invoice'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InvoiceForm;
