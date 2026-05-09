import { useState } from 'react';
import { ThemeProvider, lightTheme, darkTheme } from './canvas-shim';
import DSEArchitecturePresentation from './dse-architecture-presentation';

export default function App() {
  const [dark, setDark] = useState(false);
  const theme = dark ? darkTheme : lightTheme;

  return (
    <ThemeProvider theme={theme}>
      <div
        style={{
          minHeight: '100vh',
          background: theme.bg.base,
          color: theme.text.primary,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
        }}
      >
        {/* App header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: 44,
            background: theme.bg.chrome,
            borderBottom: `1px solid ${theme.stroke.primary}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: theme.text.primary, letterSpacing: '-0.01em' }}>
              DSE Architecture Presentation
            </span>
            <span
              style={{
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 100,
                background: theme.fill.secondary,
                border: `1px solid ${theme.stroke.primary}`,
                color: theme.text.secondary,
                whiteSpace: 'nowrap',
              }}
            >
              Dar es Salaam Stock Exchange · May 2026
            </span>
          </div>
          <button
            onClick={() => setDark((d) => !d)}
            style={{
              padding: '4px 12px',
              fontSize: 12,
              borderRadius: 6,
              border: `1px solid ${theme.stroke.primary}`,
              background: theme.fill.secondary,
              color: theme.text.primary,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            {dark ? 'Light' : 'Dark'}
          </button>
        </div>

        <DSEArchitecturePresentation />
      </div>
    </ThemeProvider>
  );
}
