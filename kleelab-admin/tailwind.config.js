/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  // Tailwind's `hover:` variant fires on touch devices too, where the "hover"
  // sticks after a tap. Restricting it to real pointers keeps phones honest.
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      // One line: flat fields of cobalt, prussian, sun and paper, and one thick
      // yellow line that starts tangled and ends straight.
      colors: {
        paper: '#f3f6fc',
        grid: '#dfe6f6',
        white: '#ffffff',
        ink: {
          DEFAULT: '#0e1530',
          soft: '#2b3555',
        },
        // 6.0:1 on paper and 6.5:1 on white, so it carries secondary copy.
        muted: '#55607f',
        line: {
          DEFAULT: '#cfd8ec',
          strong: '#0e1530',
        },
        cobalt: {
          DEFAULT: '#2340e8',
          dark: '#1a30b8',
          soft: '#e6eafd',
        },
        sun: {
          DEFAULT: '#ffd23f',
          soft: '#fff3c4',
        },
        mint: '#d9f5e5',
        prussian: {
          DEFAULT: '#0c2470',
          deep: '#06123d',
          line: '#7f9cff',
        },
        sky: '#7f9cff',
        chalk: '#e8eeff',
        danger: {
          DEFAULT: '#b42318',
          soft: '#fde8e6',
        },
      },
      fontFamily: {
        // display -> headlines and statements; sans -> everything else. No code font.
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        // Fields are flat. Only things that float above the page (menus, dialogs) cast a shadow.
        block: '0 30px 60px -32px rgba(6, 18, 61, 0.35)',
      },
      fontSize: {
        't-hero': ['clamp(3.25rem, 9vw, 9.5rem)', { lineHeight: '0.88', letterSpacing: '-0.055em' }],
        't-1': ['clamp(2.75rem, 6.6vw, 6.75rem)', { lineHeight: '0.95' }],
        't-2': ['clamp(1.75rem, 3.1vw, 3rem)', { lineHeight: '1.05' }],
        't-3': ['clamp(1.3rem, 1.7vw, 1.6rem)', { lineHeight: '1.3' }],
      },
      borderRadius: {
        // The one large corner a section may have, where the line would turn.
        curve: 'clamp(50px, 7vw, 110px)',
      },
      maxWidth: {
        content: '1180px',
        measure: '66ch',
      },
    },
  },
  plugins: [],
};
