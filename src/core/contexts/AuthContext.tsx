import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../../services/api/client';

interface User {
    id: string;
    email?: string;
    mobile: string;
    name: string;
    role: 'PATIENT' | 'ADMIN' | 'DOCTOR' | 'STAFF' | 'SUPER_ADMIN';
    tenant_id?: string;
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (mobile: string, role?: string) => Promise<void>;
    logout: () => void;
    setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user is saved in localStorage
        const savedUser = localStorage.getItem('current_user');
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error('Failed to parse saved user:', error);
            }
        }
        setIsLoading(false);
    }, []);

    const login = async (mobile: string, role: string = 'PATIENT') => {
        setIsLoading(true);
        try {
            // For MVP: Simple mobile-based lookup (no password)
            // In production, you'd use Supabase Auth
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('mobile', mobile)
                .eq('role', role)
                .limit(1)
                .single();

            if (error || !data) {
                throw new Error('User not found');
            }

            const userData: User = {
                id: data.id,
                email: data.email,
                mobile: data.mobile,
                name: data.name,
                role: data.role,
                tenant_id: data.tenant_id,
            };

            setUser(userData);
            localStorage.setItem('current_user', JSON.stringify(userData));
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('current_user');
        localStorage.removeItem('current_clinic_subdomain');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                login,
                logout,
                setUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
