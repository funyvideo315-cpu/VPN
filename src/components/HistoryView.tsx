import { useMemo, useState } from 'react';
import { Download, Trash2, ArrowRight } from 'lucide-react';
import { getServerById } from '../data/servers';
import { formatClockTime, formatDurationCompact, type CopyDictionary } from '../data/i18n';
import type { Language, SessionHistoryEntry, SwitchTrigger } from '../types/vpn';

interface HistoryViewProps {
  history: SessionHistoryEntry[];
  lang: Language;
  copy: CopyDictionary;
  onClearHistory: () => void;
  onGoConnect: () => void;
}

type TriggerFilter = 'all' | Extract<SwitchTrigger, 'auto-5m' | 'manual' | 'initial'>;

export function HistoryView({
  history,
  lang,
  copy,
  onClearHistory,
  onGoConnect,
}: HistoryViewProps) {
  const [filter, setFilter] = useState<TriggerFilter>('all');
  const [confirmingClear, setConfirmingClear] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'all') return history;
    return history.filter((item) => item.trigger === filter);
  }, [history, filter]);

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const header = ['Time', 'From Country', 'To Country', 'Assigned IP', 'Plan', 'Trigger', 'DurationSec', 'PingMs'];
    const rows = filtered.map((entry) => {
      const from = getServerById(entry.previousServerId);
      const to = getServerById(entry.serverId);
      return [
        new Date(entry.timestamp).toISOString(),
        from ? from.countryEn : 'None',
        to ? to.countryEn : entry.serverId,
        entry.assignedIp,
        entry.plan,
        entry.trigger,
        String(entry.durationSec),
        String(entry.pingMs),
      ]
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relayshift-history-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearClick = () => {
    if (!confirmingClear) {
      setConfirmingClear(true);
      window.setTimeout(() => setConfirmingClear(false), 3500);
      return;
    }
    setConfirmingClear(false);
    onClearHistory();
  };

  const filterTabs: Array<{ id: TriggerFilter; label: string }> = [
    { id: 'all', label: copy.history.filterAll },
    { id: 'auto-5m', label: copy.history.filterAuto },
    { id: 'manual', label: copy.history.filterManual },
    { id: 'initial', label: copy.history.filterInitial },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{copy.history.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{copy.history.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.history.exportCsv}
          </button>

          <button
            type="button"
            onClick={handleClearClick}
            disabled={history.length === 0}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
              confirmingClear
                ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                : 'border-slate-700 bg-[#111827] text-slate-300 hover:border-rose-500/40 hover:text-rose-200'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {confirmingClear ? copy.history.confirmClear : copy.history.clearAll}
          </button>
        </div>
      </div>

      {/* Filter segmented bar */}
      <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#111827] border border-slate-800/80 p-1 w-fit max-w-full">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.id ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-100">{copy.history.emptyTitle}</p>
            <p className="mt-1 max-w-md text-sm text-slate-400">{copy.history.emptySub}</p>
            <button
              type="button"
              onClick={onGoConnect}
              className="mt-5 cursor-pointer rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              {copy.history.goConnect}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800/90 text-xs font-medium text-slate-400">
                  <th className="py-3 px-5 text-start font-medium">{copy.history.colTime}</th>
                  <th className="py-3 px-4 text-start font-medium">{copy.history.colRoute}</th>
                  <th className="py-3 px-4 text-start font-medium">{copy.history.colIp}</th>
                  <th className="py-3 px-4 text-start font-medium hidden sm:table-cell">
                    {copy.history.colPlan}
                  </th>
                  <th className="py-3 px-4 text-start font-medium">{copy.history.colTrigger}</th>
                  <th className="py-3 px-4 text-end font-medium hidden md:table-cell">
                    {copy.history.colDuration}
                  </th>
                  <th className="py-3 px-5 text-end font-medium hidden sm:table-cell">
                    {copy.history.colPing}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((entry) => {
                  const prev = getServerById(entry.previousServerId);
                  const next = getServerById(entry.serverId);
                  const prevLabel = prev
                    ? lang === 'ur'
                      ? prev.countryUr
                      : prev.countryEn
                    : null;
                  const nextLabel = next
                    ? lang === 'ur'
                      ? next.countryUr
                      : next.countryEn
                    : entry.serverId;

                  const triggerColor =
                    entry.trigger === 'auto-5m'
                      ? 'text-amber-300'
                      : entry.trigger === 'plan-change'
                        ? 'text-sky-300'
                        : 'text-emerald-400';

                  return (
                    <tr key={entry.id} className="transition-colors hover:bg-slate-800/40">
                      <td className="py-3 px-5 font-mono text-xs tabular-nums text-slate-400 whitespace-nowrap" dir="ltr">
                        {formatClockTime(entry.timestamp, lang)}
                      </td>
                      <td className="py-3 px-4 text-slate-100 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {prevLabel && (
                            <>
                              <span className="text-slate-400">{prevLabel}</span>
                              <ArrowRight
                                className="h-3.5 w-3.5 text-slate-600 shrink-0"
                                aria-hidden="true"
                              />
                            </>
                          )}
                          <span className="font-medium">{nextLabel}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap" dir="ltr">
                        {entry.assignedIp}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400 hidden sm:table-cell whitespace-nowrap">
                        {entry.plan === 'premium' ? copy.common.premiumPlan : copy.common.freePlan}
                      </td>
                      <td className={`py-3 px-4 text-xs font-medium whitespace-nowrap ${triggerColor}`}>
                        {copy.history.triggers[entry.trigger]}
                      </td>
                      <td className="py-3 px-4 text-end font-mono text-xs tabular-nums text-slate-300 hidden md:table-cell whitespace-nowrap" dir="ltr">
                        {entry.durationSec > 0 ? formatDurationCompact(entry.durationSec) : '—'}
                      </td>
                      <td className="py-3 px-5 text-end font-mono text-xs tabular-nums text-slate-300 hidden sm:table-cell whitespace-nowrap" dir="ltr">
                        {entry.pingMs} {copy.common.ms}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
