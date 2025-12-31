
import { createClient } from '@supabase/supabase-js';

// Hardcoded for 'Roots & Co' MVP deployment
const supabaseUrl = 'https://wwxtovmrpluwikhxezlv.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind3eHRvdm1ycGx1d2lraHhlemx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcxNzUxNjQsImV4cCI6MjA4Mjc1MTE2NH0.skhgxBgYITB5P0Ay6kiuw739UPEr_V3LdYjOw1m5oP4';

// The warning about missing credentials is no longer relevant with hardcoded values.
// if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
//     console.warn('⚠️  Supabase credentials not found. Using mock mode with placeholder credentials.');
// }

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
