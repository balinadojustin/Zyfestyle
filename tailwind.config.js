const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    // Colours live in src/styles/theme.css
    colors: { bg: v('bg'), card: v('card'), ink: v('ink'), muted: v('muted'), line: v('line'),
      brand: v('brand'), onbrand: v('onbrand'), soft: v('soft'), danger: v('danger'), warn: v('warn') },
    fontFamily: { sans: ['Nunito', 'system-ui', 'sans-serif'], display: ['Fraunces', 'Georgia', 'serif'] },
  } },
  plugins: [],
}
