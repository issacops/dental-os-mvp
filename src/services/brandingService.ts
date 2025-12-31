import { Clinic, ClinicBranding } from '../core/types/tenant';

export class BrandingService {
    /**
     * Apply dynamic branding to the document
     */
    static applyBranding(clinic: Clinic) {
        if (!clinic) return;

        // Apply theme colors to CSS variables
        const root = document.documentElement;
        root.style.setProperty('--color-primary', clinic.primary_color);
        root.style.setProperty('--color-secondary', clinic.secondary_color);

        // Update document title
        document.title = `${clinic.name} | Practice Management`;

        // Update meta theme color
        let themeMetaTag = document.querySelector('meta[name=\"theme-color\"]');
        if (!themeMetaTag) {
            themeMetaTag = document.createElement('meta');
            themeMetaTag.setAttribute('name', 'theme-color');
            document.head.appendChild(themeMetaTag);
        }
        themeMetaTag.setAttribute('content', clinic.primary_color);
    }

    /**
     * Generate PWA manifest JSON for the clinic
     */
    static generateManifest(clinic: Clinic): object {
        return {
            name: clinic.name,
            short_name: clinic.name,
            description: `Patient management and loyalty app for ${clinic.name}`,
            start_url: '/',
            display: 'standalone',
            background_color: '#ffffff',
            theme_color: clinic.primary_color,
            icons: [
                {
                    src: clinic.logo_url || '/icon.jpg',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'any maskable',
                },
            ],
        };
    }

    /**
     * Generate Tailwind config for the clinic's theme
     */
    static getTailwindTheme(clinic: Clinic) {
        return {
            colors: {
                primary: {
                    DEFAULT: clinic.primary_color,
                    50: this.lightenColor(clinic.primary_color, 90),
                    100: this.lightenColor(clinic.primary_color, 80),
                    500: clinic.primary_color,
                    600: this.darkenColor(clinic.primary_color, 10),
                    900: this.darkenColor(clinic.primary_color, 30),
                },
                secondary: {
                    DEFAULT: clinic.secondary_color,
                    100: this.lightenColor(clinic.secondary_color, 80),
                    400: this.lightenColor(clinic.secondary_color, 20),
                    500: clinic.secondary_color,
                    600: this.darkenColor(clinic.secondary_color, 10),
                },
            },
            fontFamily: {
                sans: [clinic.font_family, 'sans-serif'],
            },
        };
    }

    /**
     * Helper to lighten a hex color
     */
    private static lightenColor(hex: string, percent: number): string {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = ((num >> 8) & 0x00ff) + amt;
        const B = (num & 0x0000ff) + amt;
        return (
            '#' +
            (
                0x1000000 +
                (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
                (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
                (B < 255 ? (B < 1 ? 0 : B) : 255)
            )
                .toString(16)
                .slice(1)
        );
    }

    /**
     * Helper to darken a hex color
     */
    private static darkenColor(hex: string, percent: number): string {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = ((num >> 8) & 0x00ff) - amt;
        const B = (num & 0x0000ff) - amt;
        return (
            '#' +
            (
                0x1000000 +
                (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
                (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
                (B < 255 ? (B < 1 ? 0 : B) : 255)
            )
                .toString(16)
                .slice(1)
        );
    }
}
