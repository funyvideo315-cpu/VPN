import { useState } from 'react';
import { Check, Lock, RefreshCw } from 'lucide-react';
import type { CopyDictionary } from '../data/i18n';
import type { PlanTier } from '../types/vpn';

interface PlansViewProps {
  plan: PlanTier;
  copy: CopyDictionary;
  onSelectPlan: (tier: PlanTier) => void;
}

export function PlansView({ plan, copy, onSelectPlan }: PlansViewProps) {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');

  const premiumPrice =
    billing === 'yearly' ? copy.plans.premiumYearlyPrice : copy.plans.premiumMonthlyPrice;

  return (
    <div className="space-y-8">
      {/* Header + Billing cadence switch */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{copy.plans.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{copy.plans.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#111827] p-1 w-fit shrink-0">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              billing === 'monthly'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {copy.plans.monthly}
          </button>
          <button
            type="button"
            onClick={() => setBilling('yearly')}
            className={`cursor-pointer whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors ${
              billing === 'yearly'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {copy.plans.yearly} · {copy.plans.saveBadge}
          </button>
        </div>
      </div>

      {/* 2 Side-by-side plan cards */}
      <div className="grid gap-6 md:grid-cols-2 items-stretch">
        {/* Free Plan Card */}
        <article
          className={`flex flex-col justify-between rounded-xl border p-7 ${
            plan === 'free'
              ? 'border-emerald-500/45 bg-[#111827]'
              : 'border-slate-800/90 bg-[#111827]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-slate-50">{copy.plans.freeTitle}</h2>
              </div>
              {plan === 'free' && (
                <span className="text-xs font-semibold text-emerald-400">
                  {copy.servers.activeLabel}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-slate-400">{copy.plans.freeTagline}</p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="font-mono text-4xl font-bold tabular-nums text-slate-50" dir="ltr">
                {copy.plans.freePrice}
              </span>
              <span className="text-sm text-slate-400">{copy.plans.perMonth}</span>
            </div>

            <ul className="mt-6 space-y-3 border-t border-slate-800/80 pt-6 text-sm text-slate-300">
              {copy.plans.freeBullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={plan === 'free'}
            onClick={() => onSelectPlan('free')}
            className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              plan === 'free'
                ? 'cursor-default border border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                : 'cursor-pointer border border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500 hover:bg-slate-800'
            }`}
          >
            {plan === 'free' ? copy.plans.freeCurrentCta : copy.plans.freeSwitchCta}
          </button>
        </article>

        {/* Premium Plan Card */}
        <article
          className={`flex flex-col justify-between rounded-xl border p-7 ${
            plan === 'premium'
              ? 'border-amber-500/55 bg-[#111827]'
              : 'border-amber-500/30 bg-[#111827]'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-slate-50">{copy.plans.premiumTitle}</h2>
              </div>
              {plan === 'premium' && (
                <span className="text-xs font-semibold text-amber-300">
                  {copy.servers.activeLabel}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-slate-400">{copy.plans.premiumTagline}</p>

            <div className="mt-6 flex items-baseline gap-1">
              <span className="font-mono text-4xl font-bold tabular-nums text-slate-50" dir="ltr">
                {premiumPrice}
              </span>
              <span className="text-sm text-slate-400">{copy.plans.perMonth}</span>
            </div>

            <ul className="mt-6 space-y-3 border-t border-slate-800/80 pt-6 text-sm text-slate-300">
              {copy.plans.premiumBullets.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            disabled={plan === 'premium'}
            onClick={() => onSelectPlan('premium')}
            className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
              plan === 'premium'
                ? 'cursor-default border border-amber-500/40 bg-amber-500/12 text-amber-200'
                : 'cursor-pointer bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {plan === 'premium' ? copy.plans.premiumCurrentCta : copy.plans.premiumUpgradeCta}
          </button>
        </article>
      </div>

      <p className="text-xs text-slate-500">{copy.plans.demoNote}</p>

      {/* Concrete Comparison Matrix */}
      <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827]">
        <div className="border-b border-slate-800/80 px-6 py-4">
          <h3 className="text-sm font-semibold text-slate-100">{copy.plans.comparisonTitle}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs font-medium text-slate-400">
                <th className="py-3 px-6 text-start font-medium">{copy.plans.featureCol}</th>
                <th className="py-3 px-4 text-start font-medium">{copy.common.freePlan}</th>
                <th className="py-3 px-6 text-start font-medium text-amber-300">
                  {copy.common.premiumPlan}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {copy.plans.features.map((row) => (
                <tr key={row.name}>
                  <td className="py-3.5 px-6 font-medium text-slate-200">{row.name}</td>
                  <td className="py-3.5 px-4 text-slate-400">{row.free}</td>
                  <td className="py-3.5 px-6 font-medium text-slate-100">{row.premium}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
