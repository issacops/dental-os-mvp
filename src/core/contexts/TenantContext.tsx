import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Clinic, FeatureFlags } from '../types/tenant';
import { supabase } from '../../services/api/client';

interface TenantContextType {
    currentClinic: Clinic | null;
    isLoading: boolean;
    setCurrentClinic: (clinic: Clinic) => void;
    hasFeature: (feature: keyof FeatureFlags) => boolean;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

interface TenantProviderProps {
    children: ReactNode;
    initialClinic?: Clinic;
}

export const TenantProvider: React.FC<TenantProviderProps> = ({ children, initialClinic }) => {
    const [currentClinic, setCurrentClinic] = useState<Clinic | null>(initialClinic || null);
    const [isLoading, setIsLoading] = useState(!initialClinic);

    useEffect(() => {
        if (!initialClinic) {
            loadClinicFromSubdomain();
        }
    }, []);

    const loadClinicFromSubdomain = async () => {
        try {
            // In production, detect subdomain from window.location.hostname
            // For dev, we'll use localStorage or default to first clinic
            const savedSubdomain = localStorage.getItem('current_clinic_subdomain');

            if (savedSubdomain) {
                const { data, error } = await supabase
                    .from('clinics')
                    .select('*')
                    .eq('subdomain', savedSubdomain)
                    .single();

                if (error) throw error;
                if (data) {
                    setCurrentClinic(data);
                }
            } else {
                // Fallback: load first clinic for demo
                const { data, error } = await supabase
                    .from('clinics')
                    .select('*')
                    .limit(1)
                    .single();

                if (error) throw error;
                if (data) {
                    setCurrentClinic(data);
                    localStorage.setItem('current_clinic_subdomain', data.subdomain);
                }
            }
        } catch (error) {
            console.error('Failed to load clinic:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const hasFeature = (feature: keyof FeatureFlags): boolean => {
        return currentClinic?.features?.[feature] ?? false;
    };

    const handleSetCurrentClinic = (clinic: Clinic) => {
        setCurrentClinic(clinic);
        localStorage.setItem('current_clinic_subdomain', clinic.subdomain);
    };

    return (
        <TenantContext.Provider
            value={{
                currentClinic,
                isLoading,
                setCurrentClinic: handleSetCurrentClinic,
                hasFeature,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
};

export const useTenant = () => {
    const context = useContext(TenantContext);
    if (context === undefined) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
};
