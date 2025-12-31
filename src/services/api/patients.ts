import { supabase } from './client';

export interface PatientData {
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
}

/**
 * Get all patients for a specific tenant
 */
export async function getPatients(tenantId: string, searchQuery?: string) {
    let query = supabase
        .from('users')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('role', 'PATIENT')
        .order('created_at', { ascending: false });

    if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,mobile.ilike.%${searchQuery}%,email.ilike.%${searchQuery}%`);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching patients:', error);
        throw error;
    }

    return data;
}

/**
 * Get a single patient by ID
 */
export async function getPatientById(id: string) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .eq('role', 'PATIENT')
        .single();

    if (error) {
        console.error('Error fetching patient:', error);
        throw error;
    }

    return data;
}

/**
 * Create a new patient
 */
export async function createPatient(tenantId: string, patientData: PatientData) {
    // Create patient user
    const { data: patient, error: patientError } = await supabase
        .from('users')
        .insert([{
            tenant_id: tenantId,
            role: 'PATIENT',
            ...patientData,
        }])
        .select()
        .single();

    if (patientError) {
        console.error('Error creating patient:', patientError);
        throw patientError;
    }

    // Create wallet for patient
    const { error: walletError } = await supabase
        .from('wallets')
        .insert([{
            tenant_id: tenantId,
            user_id: patient.id,
            balance: 0,
        }]);

    if (walletError) {
        console.error('Error creating wallet:', walletError);
        // Don't throw, patient is already created
    }

    return patient;
}

/**
 * Update patient information
 */
export async function updatePatient(id: string, patientData: Partial<PatientData>) {
    const { data, error } = await supabase
        .from('users')
        .update(patientData)
        .eq('id', id)
        .eq('role', 'PATIENT')
        .select()
        .single();

    if (error) {
        console.error('Error updating patient:', error);
        throw error;
    }

    return data;
}

/**
 * Delete a patient
 */
export async function deletePatient(id: string) {
    // Wallet and related records will cascade delete due to foreign key constraints
    const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id)
        .eq('role', 'PATIENT');

    if (error) {
        console.error('Error deleting patient:', error);
        throw error;
    }

    return true;
}

/**
 * Get patients by tier
 */
export async function getPatientsByTier(tenantId: string, tier: 'MEMBER' | 'GOLD' | 'PLATINUM') {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('role', 'PATIENT')
        .eq('current_tier', tier)
        .order('lifetime_spend', { ascending: false });

    if (error) {
        console.error('Error fetching patients by tier:', error);
        throw error;
    }

    return data;
}
