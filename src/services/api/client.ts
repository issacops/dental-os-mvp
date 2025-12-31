import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    console.warn('⚠️  Supabase credentials not found. Using mock mode with placeholder credentials.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
    },
});

// Helper to set tenant context for RLS
export const setTenantContext = async (tenantId: string) => {
    const { error } = await supabase.rpc('set_config', {
        setting: 'app.current_tenant_id',
        value: tenantId,
    });

    if (error) {
        console.error('Failed to set tenant context:', error);
    }
};
