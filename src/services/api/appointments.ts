import { supabase } from './client';

export interface AppointmentData {
    patient_id: string;
    doctor_id?: string;
    scheduled_at: string;
    duration_minutes?: number;
    treatment_type?: string;
    notes?: string;
}

export interface AppointmentFilters {
    status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
    patient_id?: string;
    doctor_id?: string;
    start_date?: string;
    end_date?: string;
}

/**
 * Get appointments for a tenant with optional filters
 */
export async function getAppointments(tenantId: string, filters?: AppointmentFilters) {
    let query = supabase
        .from('appointments')
        .select(`
            *,
            patient:users!appointments_patient_id_fkey(id, name, mobile),
            doctor:users!appointments_doctor_id_fkey(id, name)
        `)
        .eq('tenant_id', tenantId)
        .order('scheduled_at', { ascending: true });

    if (filters?.status) {
        query = query.eq('status', filters.status);
    }

    if (filters?.patient_id) {
        query = query.eq('patient_id', filters.patient_id);
    }

    if (filters?.doctor_id) {
        query = query.eq('doctor_id', filters.doctor_id);
    }

    if (filters?.start_date) {
        query = query.gte('scheduled_at', filters.start_date);
    }

    if (filters?.end_date) {
        query = query.lte('scheduled_at', filters.end_date);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching appointments:', error);
        throw error;
    }

    return data;
}

/**
 * Get a single appointment by ID
 */
export async function getAppointmentById(id: string) {
    const { data, error } = await supabase
        .from('appointments')
        .select(`
            *,
            patient:users!appointments_patient_id_fkey(id, name, mobile, email),
            doctor:users!appointments_doctor_id_fkey(id, name)
        `)
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching appointment:', error);
        throw error;
    }

    return data;
}

/**
 * Create a new appointment
 */
export async function createAppointment(tenantId: string, appointmentData: AppointmentData) {
    const { data, error } = await supabase
        .from('appointments')
        .insert([{
            tenant_id: tenantId,
            status: 'scheduled',
            duration_minutes: 30, // Default duration
            ...appointmentData,
        }])
        .select(`
            *,
            patient:users!appointments_patient_id_fkey(id, name, mobile),
            doctor:users!appointments_doctor_id_fkey(id, name)
        `)
        .single();

    if (error) {
        console.error('Error creating appointment:', error);
        throw error;
    }

    return data;
}

/**
 * Update an appointment
 */
export async function updateAppointment(id: string, appointmentData: Partial<AppointmentData> & { status?: string }) {
    const { data, error } = await supabase
        .from('appointments')
        .update(appointmentData)
        .eq('id', id)
        .select(`
            *,
            patient:users!appointments_patient_id_fkey(id, name, mobile),
            doctor:users!appointments_doctor_id_fkey(id, name)
        `)
        .single();

    if (error) {
        console.error('Error updating appointment:', error);
        throw error;
    }

    return data;
}

/**
 * Delete an appointment
 */
export async function deleteAppointment(id: string) {
    const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting appointment:', error);
        throw error;
    }

    return true;
}

/**
 * Update appointment status
 */
export async function updateAppointmentStatus(
    id: string,
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'
) {
    return updateAppointment(id, { status });
}

/**
 * Mark reminder as sent
 */
export async function markReminderSent(id: string) {
    const { data, error } = await supabase
        .from('appointments')
        .update({ reminder_sent: true })
        .eq('id', id)
        .select()
        .single();

    if (error) {
        console.error('Error marking reminder sent:', error);
        throw error;
    }

    return data;
}

/**
 * Get upcoming appointments for today
 */
export async function getTodayAppointments(tenantId: string) {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(today.setHours(23, 59, 59, 999)).toISOString();

    return getAppointments(tenantId, {
        start_date: startOfDay,
        end_date: endOfDay,
    });
}
