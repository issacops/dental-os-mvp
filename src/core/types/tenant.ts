// Core domain types for multi-tenant dental clinic OS

export interface Clinic {
    id: string;
    name: string;
    subdomain: string;
    logo_url?: string;
    primary_color: string;
    secondary_color: string;
    font_family: string;
    contact_phone?: string;
    contact_email?: string;
    address?: string;
    subscription_tier: 'basic' | 'pro' | 'enterprise';
    features: FeatureFlags;
    created_at: string;
    updated_at: string;
}

export interface FeatureFlags {
    loyalty_enabled: boolean;
    appointments_enabled: boolean;
    billing_enabled: boolean;
    inventory_enabled: boolean;
    analytics_enabled?: boolean;
    marketing_enabled?: boolean;
}

export interface ClinicBranding {
    logo_url?: string;
    primary_color: string;
    secondary_color: string;
    font_family: string;
    app_name: string;
}

// Appointment types
export interface Appointment {
    id: string;
    tenant_id: string;
    patient_id: string;
    doctor_id?: string;
    scheduled_at: string;
    duration_minutes: number;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
    treatment_type?: string;
    notes?: string;
    reminder_sent: boolean;
    created_at: string;
    updated_at: string;
}

// Invoice types
export interface Invoice {
    id: string;
    tenant_id: string;
    patient_id: string;
    appointment_id?: string;
    invoice_number: string;
    total_amount: number;
    paid_amount: number;
    loyalty_credits_used: number;
    status: 'pending' | 'partial' | 'paid' | 'cancelled';
    due_date?: string;
    line_items?: InvoiceLineItem[];
    created_at: string;
    updated_at: string;
}

export interface InvoiceLineItem {
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
}

export interface Payment {
    id: string;
    tenant_id: string;
    invoice_id: string;
    amount: number;
    payment_method: 'CASH' | 'CARD' | 'UPI' | 'NEFT' | 'LOYALTY_CREDIT';
    transaction_id?: string;
    paid_at: string;
    created_at: string;
}
