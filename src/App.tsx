import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { WorldMap } from './components/WorldMap';
import { ConnectionConsole } from './components/ConnectionConsole';
import { ServersView } from './components/ServersView';
import { HistoryView } from './components/HistoryView';
import { PlansView } from './components/PlansView';
import { LockUpgradeModal } from './components/LockUpgradeModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  FREE_SESSION_DURATION_SECONDS,
  VPN_SERVERS,
  generateRotatingIp,
  getServerById,
  pickNextRotationServer,
  samplePing,
} from './data/servers';
import {
  COPY,
  formatClockTime,
  formatDurationCompact,
  formatDurationMMSS,
} from './data/i18n';
import type {
  AppView,
  ConnectionPhase,
  Language,
  PlanTier,
  ResetStep,
  SessionHistoryEntry,
  SwitchTrigger,
  TimerSpeed,
  VpnServer,
} from './types/vpn';

const STORAGE_KEY = 'relayshift_vpn_state_v1';

interface PersistedState {
  lang: Language;
  plan: PlanTier;
  fixedServerId: string;
  history: SessionHistoryEntry[];
  rotationsCount: number;
  visitedIds: string[];
}

function loadPersistedState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      lang: parsed.lang === 'ur' ? 'ur' : 'en',
      plan: parsed.plan === 'premium' ? 'premium' : 'free',
      fixedServerId:
        typeof parsed.fixedServerId === 'string' && getServerById(parsed.fixedServerId)
          ? parsed.fixedServerId
          : 'de-fra',
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 120) : [],
      rotationsCount: typeof parsed.rotationsCount === 'number' ? parsed.rotationsCount : 0,
      visitedIds: Array.isArray(parsed.visitedIds) ? parsed.visitedIds : [],
    };
  } catch {
    return {
      lang: 'en',
      plan: 'free',
      fixedServerId: 'de-fra',
      history: [],
      rotationsCount: 0,
      visitedIds: [],
    };
  }
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [lang, setLang] = useState<Language>(initial.lang);
  const [plan, setPlan] = useState<PlanTier>(initial.plan);
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [phase, setPhase] = useState<ConnectionPhase>('disconnected');
  const [resetStep, setResetStep] = useState<ResetStep>('disconnecting');
  const [fixedServerId, setFixedServerId] = useState<string>(initial.fixedServerId);

  const [currentServerId, setCurrentServerId] = useState<string | null>(null);
  const [nextServerId, setNextServerId] = useState<string | null>(
    () => pickNextRotationServer(null, initial.visitedIds).id,
  );
  const [assignedIp, setAssignedIp] = useState<string | null>(null);
  const [livePingMs, setLivePingMs] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(FREE_SESSION_DURATION_SECONDS);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timerSpeed, setTimerSpeed] = useState<TimerSpeed>(1);
  const [rotationsCount, setRotationsCount] = useState<number>(initial.rotationsCount);
  const [visitedIds, setVisitedIds] = useState<string[]>(initial.visitedIds);
  const [history, setHistory] = useState<SessionHistoryEntry[]>(initial.history);
  const [modalServer, setModalServer] = useState<VpnServer | null>(null);

  const timersRef = useRef<number[]>([]);
  const resetInProgressRef = useRef(false);

  const copy = COPY[lang];
  const currentServer = useMemo(() => getServerById(currentServerId) ?? null, [currentServerId]);
  const nextServer = useMemo(() => getServerById(nextServerId) ?? null, [nextServerId]);

  // Keep <html lang dir> in sync with language toggle
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  }, [lang]);

  // Persist user preferences and session log in localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        lang,
        plan,
        fixedServerId,
        history: history.slice(0, 120),
        rotationsCount,
        visitedIds,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang, plan, fixedServerId, history, rotationsCount, visitedIds]);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearScheduledTimers(), [clearScheduledTimers]);

  const recordSwitch = useCallback(
    (
      server: VpnServer,
      previousServerId: string | null,
      ip: string,
      ping: number,
      targetPlan: PlanTier,
      trigger: SwitchTrigger,
      durationSec: number,
    ) => {
      const entry: SessionHistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        serverId: server.id,
        previousServerId,
        assignedIp: ip,
        plan: targetPlan,
        trigger,
        durationSec,
        pingMs: ping,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 120));
    },
    [],
  );

  const queueNextServer = useCallback((activeId: string, updatedVisited: string[]) => {
    const picked = pickNextRotationServer(activeId, updatedVisited);
    setNextServerId(picked.id);
    return picked;
  }, []);

  const markVisited = useCallback((serverId: string, prevVisited: string[]) => {
    const next = prevVisited.includes(serverId) ? prevVisited : [...prevVisited, serverId];
    // Once all 24 countries have been visited, start a fresh cycle keeping the newest
    if (next.length >= VPN_SERVERS.length) {
      return [serverId];
    }
    return next;
  }, []);

  /** Perform the realistic disconnect -> select new country -> reconnect sequence */
  const performAutoReset = useCallback(
    (trigger: SwitchTrigger = 'auto-5m') => {
      if (resetInProgressRef.current) return;
      resetInProgressRef.current = true;
      clearScheduledTimers();

      const prevServerId = currentServerId;
      const elapsedSnapshot = elapsedSeconds;
      const targetServer =
        getServerById(nextServerId && nextServerId !== prevServerId ? nextServerId : null) ??
        pickNextRotationServer(prevServerId, visitedIds);

      setPhase('resetting');
      setResetStep('disconnecting');

      const t1 = window.setTimeout(() => {
        setResetStep('selecting');
      }, 800);

      const t2 = window.setTimeout(() => {
        setResetStep('reconnecting');
        setCurrentServerId(targetServer.id);
        const newIp = generateRotatingIp(targetServer);
        const newPing = samplePing(targetServer);
        setAssignedIp(newIp);
        setLivePingMs(newPing);
      }, 1550);

      const t3 = window.setTimeout(() => {
        const ip = generateRotatingIp(targetServer);
        const ping = samplePing(targetServer);
        setCurrentServerId(targetServer.id);
        setAssignedIp(ip);
        setLivePingMs(ping);
        setRemainingSeconds(FREE_SESSION_DURATION_SECONDS);
        setElapsedSeconds(0);
        setPhase('connected');
        setRotationsCount((c) => c + 1);

        const nextVisited = markVisited(targetServer.id, visitedIds);
        setVisitedIds(nextVisited);
        queueNextServer(targetServer.id, nextVisited);

        recordSwitch(targetServer, prevServerId, ip, ping, 'free', trigger, elapsedSnapshot);
        resetInProgressRef.current = false;
      }, 2400);

      timersRef.current.push(t1, t2, t3);
    },
    [
      clearScheduledTimers,
      currentServerId,
      elapsedSeconds,
      markVisited,
      nextServerId,
      queueNextServer,
      recordSwitch,
      visitedIds,
    ],
  );

  // Live countdown ticker when connected
  useEffect(() => {
    if (phase !== 'connected') return;

    const intervalMs = 1000;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);

      if (plan === 'free') {
        setRemainingSeconds((prev) => {
          const next = prev - timerSpeed;
          if (next <= 0) {
            return 0;
          }
          return next;
        });
      }
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [phase, plan, timerSpeed]);

  // Trigger automatic reset the moment the 5:00 Free timer reaches 00:00
  useEffect(() => {
    if (phase === 'connected' && plan === 'free' && remainingSeconds <= 0) {
      performAutoReset('auto-5m');
    }
  }, [phase, plan, remainingSeconds, performAutoReset]);

  const handleToggleConnect = () => {
    clearScheduledTimers();
    resetInProgressRef.current = false;

    if (phase === 'connected') {
      setPhase('disconnected');
      setRemainingSeconds(FREE_SESSION_DURATION_SECONDS);
      setElapsedSeconds(0);
      return;
    }

    const targetServer =
      plan === 'premium'
        ? getServerById(fixedServerId) ?? VPN_SERVERS[2]
        : nextServer ?? pickNextRotationServer(null, visitedIds);

    setPhase('connecting');
    setCurrentServerId(targetServer.id);

    const t = window.setTimeout(() => {
      const ip = plan === 'premium' ? targetServer.dedicatedIp : generateRotatingIp(targetServer);
      const ping = samplePing(targetServer);
      setAssignedIp(ip);
      setLivePingMs(ping);
      setRemainingSeconds(FREE_SESSION_DURATION_SECONDS);
      setElapsedSeconds(0);
      setPhase('connected');

      if (plan === 'free') {
        const nextVisited = markVisited(targetServer.id, visitedIds);
        setVisitedIds(nextVisited);
        queueNextServer(targetServer.id, nextVisited);
      }

      recordSwitch(targetServer, null, ip, ping, plan, 'initial', 0);
    }, 950);

    timersRef.current.push(t);
  };

  const handleManualResetTest = () => {
    if (phase === 'disconnected') {
      handleToggleConnect();
      return;
    }
    if (plan === 'free' && phase === 'connected') {
      performAutoReset('manual');
    }
  };

  const lockFixedServer = (server: VpnServer, targetPlan: PlanTier, trigger: SwitchTrigger) => {
    clearScheduledTimers();
    resetInProgressRef.current = false;

    const prevId = currentServerId;
    const prevElapsed = elapsedSeconds;
    setFixedServerId(server.id);
    setPlan(targetPlan);
    setCurrentServerId(server.id);
    setAssignedIp(server.dedicatedIp);
    const ping = samplePing(server);
    setLivePingMs(ping);
    setElapsedSeconds(0);
    setRemainingSeconds(FREE_SESSION_DURATION_SECONDS);
    setPhase('connected');

    recordSwitch(server, prevId, server.dedicatedIp, ping, targetPlan, trigger, prevElapsed);
  };

  const handleSelectServer = (server: VpnServer) => {
    if (plan === 'premium') {
      lockFixedServer(server, 'premium', 'manual');
      setActiveView('dashboard');
      return;
    }
    // Free users get a clean upgrade modal explaining fixed locking requires Premium
    setModalServer(server);
  };

  const handleConfirmUpgradeAndLock = (server: VpnServer) => {
    setModalServer(null);
    lockFixedServer(server, 'premium', 'plan-change');
    setActiveView('dashboard');
  };

  const handleSelectPlan = (tier: PlanTier) => {
    if (tier === plan) return;
    clearScheduledTimers();
    resetInProgressRef.current = false;

    if (tier === 'premium') {
      const preferred = getServerById(currentServerId ?? fixedServerId) ?? VPN_SERVERS[2];
      lockFixedServer(preferred, 'premium', 'plan-change');
      return;
    }

    // Switching back to Free resumes the 5-minute auto-rotation model
    setPlan('free');
    setRemainingSeconds(FREE_SESSION_DURATION_SECONDS);
    if (phase === 'connected' && currentServer) {
      const rotatingIp = generateRotatingIp(currentServer);
      const ping = samplePing(currentServer);
      setAssignedIp(rotatingIp);
      setLivePingMs(ping);
      setElapsedSeconds(0);
      const nextVisited = markVisited(currentServer.id, visitedIds);
      setVisitedIds(nextVisited);
      queueNextServer(currentServer.id, nextVisited);
      recordSwitch(currentServer, currentServer.id, rotatingIp, ping, 'free', 'plan-change', elapsedSeconds);
    }
  };

  const recentSwitches = history.slice(0, 5);
  const visitedPercent = Math.round((visitedIds.length / VPN_SERVERS.length) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        plan={plan}
        onPrimaryCta={() => setActiveView('plans')}
        copy={copy}
      />

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {activeView === 'dashboard' && (
          <div className="space-y-6">
            {/* Hero 2-column split: World Map (dominant anchor) + Connection Console */}
            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-8 min-w-0">
                <WorldMap
                  currentServer={currentServer}
                  nextServer={nextServer}
                  phase={phase}
                  plan={plan}
                  assignedIp={assignedIp}
                  livePingMs={livePingMs}
                  lang={lang}
                  copy={copy}
                  onSelectServer={handleSelectServer}
                />
              </div>

              <div className="lg:col-span-4 min-w-0">
                <ConnectionConsole
                  phase={phase}
                  resetStep={resetStep}
                  plan={plan}
                  currentServer={currentServer}
                  nextServer={nextServer}
                  remainingSeconds={remainingSeconds}
                  timerSpeed={timerSpeed}
                  lang={lang}
                  copy={copy}
                  onToggleConnect={handleToggleConnect}
                  onTriggerManualReset={handleManualResetTest}
                  onChangeTimerSpeed={setTimerSpeed}
                  onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
                  onOpenServers={() => setActiveView('servers')}
                  onOpenPlans={() => setActiveView('plans')}
                />
              </div>
            </div>

            {/* Full-width 4-column Key Metrics Strip below hero split */}
            <section className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827]">
              <div className="px-6 py-4">
                <div className="text-xs text-slate-400">
                  {plan === 'free'
                    ? copy.dashboard.metrics.remainingTime
                    : copy.dashboard.metrics.sessionElapsed}
                </div>
                <div
                  className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-50"
                  dir="ltr"
                >
                  {plan === 'free'
                    ? phase === 'connected'
                      ? formatDurationMMSS(remainingSeconds)
                      : '05:00'
                    : phase === 'connected'
                      ? formatDurationCompact(elapsedSeconds)
                      : copy.common.unlimited}
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="text-xs text-slate-400">{copy.dashboard.metrics.rotationsDone}</div>
                <div
                  className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-50"
                  dir="ltr"
                >
                  {rotationsCount}
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="text-xs text-slate-400">
                  {copy.dashboard.metrics.availableCountries}
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span
                    className="font-mono text-2xl font-bold tabular-nums text-slate-50"
                    dir="ltr"
                  >
                    {VPN_SERVERS.length}
                  </span>
                  <span className="text-xs text-slate-400">
                    {plan === 'free' ? copy.servers.rotatingPool : copy.servers.lockedLabel}
                  </span>
                </div>
              </div>

              <div className="px-6 py-4">
                <div className="text-xs text-slate-400">
                  {copy.dashboard.metrics.currentVirtualIp}
                </div>
                <div
                  className="mt-1.5 font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-100 truncate"
                  dir="ltr"
                >
                  {assignedIp && phase !== 'disconnected' ? assignedIp : '—'}
                </div>
              </div>
            </section>

            {/* Bottom split: Recent switches log + Rotation cycle summary */}
            <div className="grid gap-6 lg:grid-cols-12">
              <section className="lg:col-span-8 rounded-xl border border-slate-800/90 bg-[#111827]">
                <div className="flex items-center justify-between border-b border-slate-800/80 px-6 py-4">
                  <h2 className="text-sm font-semibold text-slate-100">
                    {copy.dashboard.recentSwitches}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveView('history')}
                    className="cursor-pointer text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    {copy.dashboard.viewAllHistory}
                  </button>
                </div>

                {recentSwitches.length === 0 ? (
                  <div className="px-6 py-10 text-center text-sm text-slate-400">
                    {copy.dashboard.noRecentSwitches}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/70">
                    {recentSwitches.map((entry) => {
                      const prev = getServerById(entry.previousServerId);
                      const next = getServerById(entry.serverId);
                      return (
                        <div
                          key={entry.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-xs"
                        >
                          <div className="flex items-center gap-2 text-slate-200">
                            <span className="font-mono text-slate-500 tabular-nums" dir="ltr">
                              {formatClockTime(entry.timestamp, lang)}
                            </span>
                            <span className="text-slate-700" aria-hidden="true">
                              ·
                            </span>
                            {prev && (
                              <>
                                <span className="text-slate-400">
                                  {lang === 'ur' ? prev.countryUr : prev.countryEn}
                                </span>
                                <ArrowRight
                                  className="h-3 w-3 text-slate-600"
                                  aria-hidden="true"
                                />
                              </>
                            )}
                            <span className="font-semibold text-slate-100">
                              {next
                                ? lang === 'ur'
                                  ? next.countryUr
                                  : next.countryEn
                                : entry.serverId}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-slate-400 tabular-nums" dir="ltr">
                              {entry.assignedIp}
                            </span>
                            <span
                              className={
                                entry.trigger === 'auto-5m'
                                  ? 'font-medium text-amber-300'
                                  : 'text-emerald-400'
                              }
                            >
                              {copy.history.triggers[entry.trigger]}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="lg:col-span-4 flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#111827] p-6">
                <div>
                  <h2 className="text-sm font-semibold text-slate-100">
                    {copy.dashboard.cycleProgress}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {plan === 'free'
                      ? lang === 'ur'
                        ? 'ہر 5 منٹ بعد نیا غیر استعمال شدہ ملک لگتا ہے جب تک تمام 24 ممالک کا چکر مکمل نہ ہو جائے۔'
                        : 'Every 5-minute reset switches to an unvisited country until all 24 countries complete a full cycle.'
                      : lang === 'ur'
                        ? 'پریمیم پر آٹو ری سیٹ بند ہے۔ سرورز ٹیب سے کسی بھی وقت دستی طور پر ملک تبدیل کریں۔'
                        : 'Auto-rotation is paused on Premium. Switch servers manually anytime from the Servers tab.'}
                  </p>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-mono font-semibold text-slate-100 tabular-nums" dir="ltr">
                        {visitedIds.length} / {VPN_SERVERS.length}
                      </span>
                      <span className="text-slate-400">{copy.dashboard.serversVisitedSuffix}</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          plan === 'premium' ? 'bg-amber-400' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${visitedPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => setActiveView('servers')}
                    className="cursor-pointer font-medium text-slate-200 hover:text-emerald-400 transition-colors"
                  >
                    {lang === 'ur'
                      ? `تمام ${VPN_SERVERS.length} عالمی سرورز دیکھیں ←`
                      : `Browse all ${VPN_SERVERS.length} global servers →`}
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeView === 'servers' && (
          <ServersView
            plan={plan}
            currentServerId={currentServerId}
            nextServerId={nextServerId}
            phase={phase}
            lang={lang}
            copy={copy}
            onSelectServer={handleSelectServer}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            history={history}
            lang={lang}
            copy={copy}
            onClearHistory={() => setHistory([])}
            onGoConnect={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'plans' && (
          <PlansView plan={plan} copy={copy} onSelectPlan={handleSelectPlan} />
        )}
      </main>

      {/* Quiet honest footer */}
      <footer className="border-t border-slate-800/70 bg-[#0B0F17]">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>{copy.common.simulationNotice}</span>
          <div className="flex items-center gap-4 shrink-0">
            <PWAInstallButton lang={lang} variant="subtle" />
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <button
              type="button"
              onClick={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
              className="cursor-pointer text-slate-400 hover:text-slate-200 transition-colors whitespace-nowrap"
            >
              {copy.common.langSwitchLabel}
            </button>
            <span aria-hidden="true" className="text-slate-700">
              ·
            </span>
            <span className="whitespace-nowrap">RelayShift VPN</span>
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      <LockUpgradeModal
        server={modalServer}
        lang={lang}
        copy={copy}
        onClose={() => setModalServer(null)}
        onConfirmUpgradeAndLock={handleConfirmUpgradeAndLock}
      />
    </div>
  );
}
