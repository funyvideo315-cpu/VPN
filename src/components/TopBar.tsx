import type { CopyDictionary } from '../data/i18n';
import type { AppView, PlanTier } from '../types/vpn';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  plan: PlanTier;
  onPrimaryCta: () => void;
  copy: CopyDictionary;
}

export function TopBar({ activeView, onNavigate, plan, onPrimaryCta, copy }: TopBarProps) {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'dashboard', label: copy.nav.dashboard },
    { id: 'servers', label: copy.nav.servers },
    { id: 'history', label: copy.nav.history },
    { id: 'plans', label: copy.nav.plans },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F17]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="cursor-pointer whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-slate-50 transition-colors hover:text-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
        >
          {copy.brand}
        </button>

        {/* Zone 2: 4 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative cursor-pointer py-5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
                  isActive ? 'text-slate-50' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-emerald-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <button
          type="button"
          onClick={onPrimaryCta}
          className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${
            plan === 'premium'
              ? 'border border-amber-500/40 bg-amber-500/12 text-amber-300 hover:bg-amber-500/20'
              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
          }`}
        >
          {plan === 'premium' ? copy.header.managePlan : copy.header.upgrade}
        </button>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobile"
        className="flex md:hidden items-center justify-between border-t border-slate-800/70 px-4 text-xs font-medium overflow-x-auto"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative cursor-pointer py-2.5 px-2 whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-0 h-[2px] bg-emerald-400"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
