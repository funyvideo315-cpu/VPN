import { Globe, Lock, Power, RefreshCw, ShieldCheck } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { FREE_SESSION_DURATION_SECONDS } from '../data/servers';
import { formatDurationMMSS, type CopyDictionary } from '../data/i18n';
import type {
  ConnectionPhase,
  Language,
  PlanTier,
  ResetStep,
  TimerSpeed,
  VpnServer,
} from '../types/vpn';

interface ConnectionConsoleProps {
  phase: ConnectionPhase;
  resetStep: ResetStep;
  plan: PlanTier;
  currentServer: VpnServer | null;
  nextServer: VpnServer | null;
  remainingSeconds: number;
  timerSpeed: TimerSpeed;
  lang: Language;
  copy: CopyDictionary;
  onToggleConnect: () => void;
  onTriggerManualReset: () => void;
  onChangeTimerSpeed: (speed: TimerSpeed) => void;
  onToggleLanguage: () => void;
  onOpenServers: () => void;
  onOpenPlans: () => void;
}

const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function ConnectionConsole({
  phase,
  resetStep,
  plan,
  currentServer,
  nextServer,
  remainingSeconds,
  timerSpeed,
  lang,
  copy,
  onToggleConnect,
  onTriggerManualReset,
  onChangeTimerSpeed,
  onToggleLanguage,
  onOpenServers,
  onOpenPlans,
}: ConnectionConsoleProps) {
  const isConnected = phase === 'connected';
  const isConnecting = phase === 'connecting';
  const isResetting = phase === 'resetting';
  const isFree = plan === 'free';

  const progressFraction =
    isFree && isConnected
      ? Math.max(0, Math.min(1, remainingSeconds / FREE_SESSION_DURATION_SECONDS))
      : isConnected
        ? 1
        : 0;

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressFraction);
  const isUrgent = isFree && isConnected && remainingSeconds <= 30;

  const ringStrokeColor = isResetting
    ? '#F59E0B'
    : isConnecting
      ? '#38BDF8'
      : isUrgent
        ? '#F59E0B'
        : isConnected
          ? plan === 'premium'
            ? '#F59E0B'
            : '#10B981'
          : '#334155';

  const statusText = isResetting
    ? copy.dashboard.resetting
    : isConnecting
      ? copy.dashboard.connecting
      : isConnected
        ? copy.dashboard.connected
        : copy.dashboard.disconnected;

  const resetMessage =
    resetStep === 'disconnecting'
      ? copy.dashboard.resetStepDisconnecting
      : resetStep === 'selecting'
        ? copy.dashboard.resetStepSelecting
        : copy.dashboard.resetStepReconnecting;

  const speedOptions: Array<{ value: TimerSpeed; label: string }> = [
    { value: 1, label: '1×' },
    { value: 15, label: '15×' },
    { value: 30, label: '30×' },
  ];

  const activeName = currentServer
    ? lang === 'ur'
      ? currentServer.countryUr
      : currentServer.countryEn
    : '—';
  const activeCity = currentServer
    ? lang === 'ur'
      ? currentServer.cityUr
      : currentServer.cityEn
    : '';
  const nextName = nextServer
    ? lang === 'ur'
      ? nextServer.countryUr
      : nextServer.countryEn
    : '—';

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-6 h-full">
      {/* Console top bar: active tier + language toggle */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            {plan === 'premium' ? (
              <Lock className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {plan === 'premium' ? copy.common.premiumPlan : copy.common.freePlan}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {plan === 'premium'
              ? copy.dashboard.premiumFixedNote
              : copy.dashboard.freeRotationNote}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <PWAInstallButton lang={lang} />
          <button
            type="button"
            onClick={onToggleLanguage}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-md border border-slate-700/80 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          >
            {copy.common.langSwitchLabel}
          </button>
        </div>
      </div>

      {/* Central tactile dial + countdown ring */}
      <div className="flex flex-col items-center py-7">
        <div className="relative flex h-[204px] w-[204px] items-center justify-center">
          <svg
            className="h-full w-full -rotate-90"
            viewBox="0 0 204 204"
            aria-hidden="true"
          >
            {/* Track circle */}
            <circle
              cx="102"
              cy="102"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(51, 65, 85, 0.45)"
              strokeWidth="6"
            />
            {/* Progress circle */}
            {isResetting || isConnecting ? (
              <circle
                cx="102"
                cy="102"
                r={RING_RADIUS}
                fill="none"
                stroke={ringStrokeColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="130 430"
                className="animate-soft-spin origin-center"
              />
            ) : (
              <circle
                cx="102"
                cy="102"
                r={RING_RADIUS}
                fill="none"
                stroke={ringStrokeColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset,stroke] duration-500 ease-linear"
              />
            )}
          </svg>

          {/* Center button */}
          <button
            type="button"
            onClick={onToggleConnect}
            disabled={isConnecting || isResetting}
            className={`absolute flex h-[156px] w-[156px] cursor-pointer flex-col items-center justify-center gap-2 rounded-full border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-wait ${
              isResetting
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                : isConnecting
                  ? 'border-sky-500/40 bg-sky-500/10 text-sky-200'
                  : isConnected
                    ? plan === 'premium'
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100 hover:bg-amber-500/15'
                      : 'border-emerald-500/40 bg-emerald-500/12 text-emerald-100 hover:bg-emerald-500/18'
                    : 'border-slate-700 bg-slate-900/90 text-slate-100 hover:border-emerald-500/60 hover:bg-slate-800/90'
            }`}
          >
            {isResetting ? (
              <RefreshCw className="h-7 w-7 text-amber-400 animate-soft-spin" aria-hidden="true" />
            ) : isConnected ? (
              <ShieldCheck
                className={`h-7 w-7 ${plan === 'premium' ? 'text-amber-400' : 'text-emerald-400'}`}
                aria-hidden="true"
              />
            ) : (
              <Power className="h-7 w-7 text-slate-300" aria-hidden="true" />
            )}

            <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
              {isResetting
                ? copy.dashboard.resetting
                : isConnecting
                  ? copy.dashboard.connecting
                  : isConnected
                    ? copy.dashboard.disconnect
                    : copy.dashboard.connect}
            </span>

            {isConnected && isFree && (
              <span
                className={`font-mono text-2xl font-bold tabular-nums leading-none ${
                  isUrgent ? 'text-amber-300' : 'text-emerald-300'
                }`}
                dir="ltr"
              >
                {formatDurationMMSS(remainingSeconds)}
              </span>
            )}

            {isConnected && plan === 'premium' && (
              <span className="font-mono text-xs font-medium text-amber-300" dir="ltr">
                ∞ FIXED
              </span>
            )}
          </button>
        </div>

        {/* Status label directly below dial */}
        <div className="mt-4 text-center">
          <div className="text-sm font-semibold text-slate-100">
            {statusText}
            {currentServer && phase !== 'disconnected' && (
              <span className="text-slate-400 font-normal">
                {' '}
                · {activeName}
                {activeCity ? `, ${activeCity}` : ''}
              </span>
            )}
          </div>
          {isResetting ? (
            <p className="mt-1 text-xs font-medium text-amber-300">{resetMessage}</p>
          ) : isConnected && isFree ? (
            <p className="mt-1 text-xs text-slate-400">
              {copy.dashboard.timeUntilReset}
              {nextServer && (
                <>
                  {' '}
                  · {copy.dashboard.nextAutoServer}:{' '}
                  <span className="font-medium text-sky-300">{nextName}</span>
                </>
              )}
            </p>
          ) : isConnected && plan === 'premium' ? (
            <p className="mt-1 text-xs text-amber-300/90">{copy.dashboard.fixedSessionSub}</p>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              {isFree
                ? lang === 'ur'
                  ? '24 ممالک میں سے ہر 5 منٹ بعد خودکار ری سیٹ ہونے والا سیشن شروع کریں'
                  : 'Starts a 5:00 rotating session across 24 countries'
                : lang === 'ur'
                  ? 'اپنے منتخب کردہ فکسڈ ملک پر بغیر ٹائمر کے کنکٹ کریں'
                  : 'Locks onto your chosen fixed country with no timer'}
            </p>
          )}
        </div>
      </div>

      {/* Bottom contextual action controls */}
      <div className="space-y-3 border-t border-slate-800/80 pt-4">
        {isFree ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-400">{copy.dashboard.timerSpeedLabel}</span>
              <div
                className="flex items-center gap-1 rounded-lg bg-slate-900 p-1"
                role="group"
                aria-label={copy.dashboard.timerSpeedLabel}
              >
                {speedOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeTimerSpeed(opt.value)}
                    className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                      timerSpeed === opt.value
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onTriggerManualReset}
                disabled={isConnecting || isResetting}
                className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.dashboard.resetNow}
              </button>

              <button
                type="button"
                onClick={onOpenPlans}
                className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-2.5 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25 whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.header.upgrade}
              </button>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenServers}
              className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/12 px-3 py-2.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.dashboard.changeFixedServer}
            </button>

            <button
              type="button"
              onClick={onOpenPlans}
              className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 whitespace-nowrap"
            >
              {copy.nav.plans}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
