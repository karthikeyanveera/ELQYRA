/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '380px'
      },
      colors: {
        canvas: '#F7FAFA',
        surface: '#FFFFFF',
        mint: '#EFF9F7',
        border: '#DCE8E6',
        ink: '#12171A',
        slateMuted: '#4A585D',
        forest: {
          900: '#032E26',
          800: '#054E41'
        },
        emeraldBrand: {
          DEFAULT: '#008B74',
          light: '#009E84',
          hover: '#007360',
          mint: '#00C89E',
          luminous: '#00DCA8'
        },
        cerulean: {
          DEFAULT: '#0284C7',
          glow: '#38BDF8',
          tint: '#E0F2FE'
        },
        indigoBrand: {
          DEFAULT: '#4F46E5',
          glow: '#818CF8',
          tint: '#EEF2FF'
        },
        amberBrand: {
          DEFAULT: '#D97706',
          warm: '#F59E0B',
          tint: '#FEF3C7'
        }
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        sans: ['Inter', 'sans-serif']
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(3, 46, 38, 0.05), 0 1px 4px -1px rgba(3, 46, 38, 0.03)',
        elevated: '0 14px 36px -6px rgba(3, 46, 38, 0.08), 0 4px 12px -2px rgba(0, 139, 116, 0.06)'
      }
    }
  },
  plugins: []
};
