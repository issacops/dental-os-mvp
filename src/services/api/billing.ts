import { supabase } from './client';

export interface InvoiceLineItem {
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
}

export interface InvoiceData {
    patient_id: string;
    appointment_id?: string;
    total_amount: number;
    line_items: InvoiceLineItem[];
    due_date?: string;
}

export interface PaymentData {
    amount: number;
    payment_method: 'CASH' | 'CARD' | 'UPI' | 'NEFT' | 'LOYALTY_CREDIT';
    transaction_id?: string;
}

export interface InvoiceFilters {
    status?: 'pending' | 'partial' | 'paid' | 'cancelled';
    patient_id?: string;
    start_date?: string;
    end_date?: string;
}

/**
 * Generate unique invoice number
 */
async function generateInvoiceNumber(tenantId: string): Promise<string> {
    const { count } = await supabase
        .from('invoices')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId);

    const invoiceNum = (count || 0) + 1;
    const year = new Date().getFullYear();
    return `INV-${year}-${String(invoiceNum).padStart(5, '0')}`;
}

/**
 * Get invoices for a tenant with optional filters
 */
export async function getInvoices(tenantId: string, filters?: InvoiceFilters) {
    let query = supabase
        .from('invoices')
        .select(`
            *,
            patient:users!invoices_patient_id_fkey(id, name, mobile),
            appointment:appointments(id, scheduled_at, treatment_type)
        `)
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

    if (filters?.status) {
        query = query.eq('status', filters.status);
    }

    if (filters?.patient_id) {
        query = query.eq('patient_id', filters.patient_id);
    }

    if (filters?.start_date) {
        query = query.gte('created_at', filters.start_date);
    }

    if (filters?.end_date) {
        query = query.lte('created_at', filters.end_date);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching invoices:', error);
        throw error;
    }

    return data;
}

/**
 * Get a single invoice by ID
 */
export async function getInvoiceById(id: string) {
    const { data, error } = await supabase
        .from('invoices')
        .select(`
            *,
            patient:users!invoices_patient_id_fkey(id, name, mobile, email),
            appointment:appointments(id, scheduled_at, treatment_type)
        `)
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching invoice:', error);
        throw error;
    }

    return data;
}

/**
 * Create a new invoice
 */
export async function createInvoice(tenantId: string, invoiceData: InvoiceData) {
    const invoiceNumber = await generateInvoiceNumber(tenantId);

    const { data, error } = await supabase
        .from('invoices')
        .insert([{
            tenant_id: tenantId,
            invoice_number: invoiceNumber,
            status: 'pending',
            paid_amount: 0,
            loyalty_credits_used: 0,
            ...invoiceData,
        }])
        .select(`
            *,
            patient:users!invoices_patient_id_fkey(id, name, mobile)
        `)
        .single();

    if (error) {
        console.error('Error creating invoice:', error);
        throw error;
    }

    return data;
}

/**
 * Record a payment for an invoice
 */
export async function recordPayment(
    invoiceId: string,
    tenantId: string,
    paymentData: PaymentData
) {
    // Get current invoice
    const invoice = await getInvoiceById(invoiceId);

    if (!invoice) {
        throw new Error('Invoice not found');
    }

    // Create payment record
    const { data: payment, error: paymentError } = await supabase
        .from('payments')
        .insert([{
            tenant_id: tenantId,
            invoice_id: invoiceId,
            ...paymentData,
        }])
        .select()
        .single();

    if (paymentError) {
        console.error('Error recording payment:', paymentError);
        throw paymentError;
    }

    // Update invoice paid amount and status
    const newPaidAmount = invoice.paid_amount + paymentData.amount;
    let newStatus: 'pending' | 'partial' | 'paid' = 'partial';

    if (newPaidAmount >= invoice.total_amount) {
        newStatus = 'paid';
    } else if (newPaidAmount === 0) {
        newStatus = 'pending';
    }

    const { data: updatedInvoice, error: updateError } = await supabase
        .from('invoices')
        .update({
            paid_amount: newPaidAmount,
            status: newStatus,
        })
        .eq('id', invoiceId)
        .select()
        .single();

    if (updateError) {
        console.error('Error updating invoice:', updateError);
        throw updateError;
    }

    return { payment, invoice: updatedInvoice };
}

/**
 * Get payment history for an invoice
 */
export async function getPaymentsByInvoice(invoiceId: string) {
    const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('invoice_id', invoiceId)
        .order('paid_at', { ascending: false });

    if (error) {
        console.error('Error fetching payments:', error);
        throw error;
    }

    return data;
}

/**
 * Get payment history for a tenant
 */
export async function getPayments(tenantId: string, filters?: { start_date?: string; end_date?: string }) {
    let query = supabase
        .from('payments')
        .select(`
            *,
            invoice:invoices(invoice_number, patient:users(name))
        `)
        .eq('tenant_id', tenantId)
        .order('paid_at', { ascending: false });

    if (filters?.start_date) {
        query = query.gte('paid_at', filters.start_date);
    }

    if (filters?.end_date) {
        query = query.lte('paid_at', filters.end_date);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching payments:', error);
        throw error;
    }

    return data;
}

/**
 * Cancel an invoice
 */
export async function cancelInvoice(id: string) {
    const { data, error } = await supabase
        .from('invoices')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error cancelling invoice:', error);
        throw error;
    }

    return data;
}
