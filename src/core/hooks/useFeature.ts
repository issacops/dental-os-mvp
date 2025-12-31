import { useTenant } from '../contexts/TenantContext';
import { FeatureFlags } from '../types/tenant';

/**
 * Hook to check if a feature is enabled for the current tenant
 * @param featureName - The feature flag to check
 * @returns true if feature is enabled, false otherwise
 */
export function useFeature(featureName: keyof FeatureFlags): boolean {
    const { hasFeature } = useTenant();
    return hasFeature(featureName);
}
