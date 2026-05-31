import type { PropsWithChildren } from "react";

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="mrml-shell">
      <div className="page-bg" aria-hidden="true" />
      <div className="app-bg-ambient" aria-hidden="true">
        <div className="aurora-mesh" />
        <div className="bg-grid-fine" />
        <div className="wave-layer wave-layer--top wave-layer--a">
          <svg viewBox="0 0 2400 320" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="wave-path wave-path--accent-strong"
              d="M0,160 C300,60 500,260 800,160 C1100,60 1300,260 1600,160 C1900,60 2100,260 2400,160"
            />
            <path
              className="wave-path wave-path--blue-soft"
              d="M0,200 C400,100 600,300 1000,200 C1400,100 1800,300 2400,200"
            />
          </svg>
        </div>
        <div className="wave-layer wave-layer--a">
          <svg viewBox="0 0 2400 420" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="wave-path wave-path--accent-strong"
              d="M0,220 C200,120 400,320 600,220 C800,120 1000,320 1200,220 C1400,120 1600,320 1800,220 C2000,120 2200,320 2400,220"
            />
            <path
              className="wave-path wave-path--blue-mid"
              d="M0,260 C250,160 450,360 700,260 C950,160 1150,360 1400,260 C1650,160 1850,360 2100,260 C2250,180 2350,280 2400,240"
            />
            <path
              className="wave-path wave-path--purple-soft"
              d="M0,300 C300,200 500,400 800,300 C1100,200 1300,400 1600,300 C1900,200 2100,400 2400,300"
            />
          </svg>
        </div>
        <div className="wave-layer wave-layer--b">
          <svg viewBox="0 0 2400 420" preserveAspectRatio="none" aria-hidden="true">
            <path
              className="wave-path wave-path--accent-muted"
              d="M0,280 C350,180 550,380 900,280 C1250,180 1450,380 1800,280 C2050,200 2250,360 2400,300"
            />
            <path
              className="wave-path wave-path--neutral"
              d="M0,320 C400,220 600,420 1000,320 C1400,220 1600,420 2000,320 C2200,280 2300,340 2400,310"
            />
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
