@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

/*
  Editorial design system — tokens as CSS variables.
  shadcn semantic names carry Editorial values so every primitive inherits the
  system. Only --primary (accent) is intended to be overridden per tenant Brand Kit.
*/
:root {
  --radius: 0.75rem; /* radius-md (12px) */

  /* surfaces */
  --background: #fcfcfd;         /* surface/canvas */
  --foreground: #16181b;         /* text/primary */
  --card: #ffffff;               /* surface/raised */
  --card-foreground: #16181b;
  --popover: #ffffff;            /* surface/overlay */
  --popover-foreground: #16181b;
  --muted: #f4f5f7;              /* surface/sunken */
  --muted-foreground: #5b6069;   /* text/secondary */

  /* accent (brand-overridable) */
  --primary: #4f46e5;            /* accent/solid */
  --primary-foreground: #ffffff; /* text/on-accent */
  --secondary: #f4f5f7;
  --secondary-foreground: #16181b;
  --accent: #eef0fe;             /* accent/soft */
  --accent-foreground: #4338ca;  /* accent/text */

  /* feedback */
  --destructive: #e02424;
  --destructive-foreground: #ffffff;

  /* lines & focus */
  --border: #ecedef;             /* border/subtle */
  --input: #dfe1e4;              /* border/default */
  --ring: #4f46e5;               /* focus/ring */

  /* text tertiary (placeholder) */
  --muted-2: #8a9099;
}

.dark {
  --background: #0b0c0e;
  --foreground: #f5f6f7;
  --card: #141618;
  --card-foreground: #f5f6f7;
  --popover: #1b1e21;
  --popover-foreground: #f5f6f7;
  --muted: #080909;
  --muted-foreground: #a6acb4;

  --primary: #4f46e5;
  --primary-foreground: #ffffff;
  --secondary: #1b1e21;
  --secondary-foreground: #f5f6f7;
  --accent: #1e2140;
  --accent-foreground: #a5b4fc;

  --destructive: #f98080;
  --destructive-foreground: #0b0c0e;

  --border: #24272b;
  --input: #2e3237;
  --ring: #a5b4fc;

  --muted-2: #71777f;
}

/* Map tokens to Tailwind's theme so utilities (bg-background, text-foreground, …) work */
@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 8px);

  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-serif: var(--font-newsreader), ui-serif, Georgia, serif;

  /* Editorial motion tokens */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-entrance: cubic-bezier(0, 0, 0, 1);
  --ease-emphasis: cubic-bezier(0.16, 1, 0.3, 1);
}

@layer base {
  * {
    border-color: var(--border);
  }
  body {
    background-color: var(--background);
    color: var(--foreground);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  /* Quality floor: visible focus, reduced-motion respected */
  :focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}
