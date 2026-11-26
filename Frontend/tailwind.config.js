/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#792c00',
        'primary-container': '#a03c00',
        'on-primary-container': '#ffc9b4',
        'inverse-primary': '#ffb596',
        secondary: '#006b5e',
        'secondary-container': '#9cefde',
        'on-secondary-container': '#0b6f62',
        tertiary: '#603d00',
        'tertiary-container': '#805200',
        'on-tertiary-container': '#ffcc8a',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',
        surface: '#f8f9ff',
        'surface-dim': '#d8dae0',
        'surface-bright': '#f8f9ff',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#f2f3fa',
        'surface-container': '#eceef4',
        'surface-container-high': '#e6e8ef',
        'surface-container-highest': '#e1e2e9',
        'on-surface': '#191c21',
        'on-surface-variant': '#57423a',
        outline: '#8b7268',
        'outline-variant': '#dec0b5',
        background: '#f8f9ff',
        'on-background': '#191c21',
        'surface-variant': '#e1e2e9',
        'canvas-warm': '#F1F0EA',
        'surface-card': '#FFFFFF',
        'surface-soft': '#F8F9FF',
        'terracotta-vivid': '#D86126',
        'terracotta-deep': '#A03C00',
        'academic-teal': '#006B5E',
        'academic-amber': '#805200',
        'border-taupe': '#8B7267',
        'border-soft': '#DFC0B4',
        'error-civic': '#BA1A1A',
        ink: {
          charcoal: '#212429'
        }
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'serif'],
        sans: ['"Public Sans"', 'sans-serif'],
      },
      borderRadius: {
        sm: '0.125rem',
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
      boxShadow: {
        'level-1': '0 1px 2px 0 rgba(33, 36, 41, 0.05)',
        'level-2': '0 4px 12px 0 rgba(33, 36, 41, 0.08)',
        'level-3': '0 12px 32px 0 rgba(33, 36, 41, 0.12)',
      }
    },
  },
  plugins: [],
}
