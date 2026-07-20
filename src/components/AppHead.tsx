import type { FC } from 'hono/jsx'

type AppHeadProps = {
  title: string
  headScript?: string
}

const APP_THEME_CSS = `
:root[data-theme='monthlypy'] {
  --color-base-100: oklch(99% 0 0);
  --color-base-200: oklch(97% 0.005 264);
  --color-base-300: oklch(92% 0.01 264);
  --color-base-content: oklch(22% 0.02 264);
  --color-primary: oklch(52% 0.18 268);
  --color-primary-content: oklch(98% 0 0);
  --color-secondary: oklch(60% 0.05 264);
  --color-secondary-content: oklch(98% 0 0);
  --color-accent: oklch(70% 0.14 268);
  --color-accent-content: oklch(20% 0.02 264);
  --color-neutral: oklch(28% 0.02 264);
  --color-neutral-content: oklch(98% 0 0);
  --color-info: oklch(70% 0.12 230);
  --color-info-content: oklch(20% 0.02 230);
  --color-success: oklch(64% 0.14 150);
  --color-success-content: oklch(20% 0.02 150);
  --color-warning: oklch(75% 0.15 80);
  --color-warning-content: oklch(20% 0.02 80);
  --color-error: oklch(60% 0.20 25);
  --color-error-content: oklch(98% 0 0);
  --radius-selector: 0.5rem;
  --radius-field: 0.5rem;
  --radius-box: 0.875rem;
  --size-selector: 0.25rem;
  --size-field: 0.25rem;
  --border: 1px;
  --depth: 0;
  --noise: 0;
}

html, body {
  font-family: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  font-feature-settings: 'cv11', 'ss01';
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.tnum {
  font-variant-numeric: tabular-nums;
  font-feature-settings: 'tnum' 1, 'cv11' 1;
}

.caption {
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: oklch(22% 0.02 264 / 0.65);
}

.divider-eyebrow {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: oklch(22% 0.02 264 / 0.55);
}
.divider-eyebrow::before,
.divider-eyebrow::after {
  content: '';
  flex: 1;
  height: 1px;
  background: oklch(92% 0.01 264);
}

.btn, .input, .select, .checkbox, .radio, .toggle, .link, .badge, .alert, .card {
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;
}

.btn-primary:not(:disabled):hover {
  transform: translateY(-1px);
}

.card-surface {
  background-color: var(--color-base-100);
  border: 1px solid var(--color-base-300);
  box-shadow: 0 1px 2px 0 rgb(15 23 42 / 0.04);
  border-radius: var(--radius-box);
}

.hairline-divide > * + * {
  border-top: 1px solid var(--color-base-300);
}
`

export const AppHead: FC<AppHeadProps> = ({ title, headScript }) => {
  return (
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <link href="https://cdn.jsdelivr.net/npm/daisyui@5" rel="stylesheet" type="text/css" />
      <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
      <link href="https://cdn.jsdelivr.net/npm/daisyui@5/themes.css" rel="stylesheet" type="text/css" />
      <style dangerouslySetInnerHTML={{ __html: APP_THEME_CSS }} />
      {headScript && <script dangerouslySetInnerHTML={{ __html: headScript }} />}
    </head>
  )
}
