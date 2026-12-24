import { useMemo, useState } from 'react';
import { Lock, Search, Check } from 'lucide-react';
import { VPN_SERVERS } from '../data/servers';
import type { CopyDictionary } from '../data/i18n';
import type { ConnectionPhase, Language, PlanTier, RegionId, VpnServer } from '../types/vpn';

interface ServersViewProps {
  plan: PlanTier;
  currentServerId: string | null;
  nextServerId: string | null;
  phase: ConnectionPhase;
  lang: Language;
  copy: CopyDictionary;
  onSelectServer: (server: VpnServer) => void;
}

type SortKey = 'country' | 'ping' | 'load';

export function ServersView({
  plan,
  currentServerId,
  nextServerId,
  phase,
  lang,
  copy,
  onSelectServer,
}: ServersViewProps) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<RegionId>('all');
  const [sortBy, setSortBy] = useState<SortKey>('country');

  const regionTabs: RegionId[] = ['all', 'europe', 'americas', 'asia-pacific', 'middle-east'];

  const filteredServers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = VPN_SERVERS.filter((server) => {
      if (region !== 'all' && server.region !== region) return false;
      if (!q) return true;
      return (
        server.countryEn.toLowerCase().includes(q) ||
        server.countryUr.toLowerCase().includes(q) ||
        server.cityEn.toLowerCase().includes(q) ||
        server.cityUr.toLowerCase().includes(q) ||
        server.code.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'ping') return a.basePingMs - b.basePingMs;
      if (sortBy === 'load') return a.loadPercent - b.loadPercent;
      const nameA = lang === 'ur' ? a.countryUr : a.countryEn;
      const nameB = lang === 'ur' ? b.countryUr : b.countryEn;
      return nameA.localeCompare(nameB);
    });
  }, [query, region, sortBy, lang]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">{copy.servers.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            {plan === 'premium' ? copy.servers.subtitlePremium : copy.servers.subtitleFree}
          </p>
        </div>
        <div className="text-xs font-medium text-slate-400 tabular-nums whitespace-nowrap">
          {filteredServers.length} / {VPN_SERVERS.length} {copy.servers.countSuffix}
        </div>
      </div>

      {/* Controls bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Region filter segmented tabs */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-[#111827] border border-slate-800/80 p-1">
          {regionTabs.map((tab) => {
            const active = region === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setRegion(tab)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {copy.regions[tab]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.servers.searchPlaceholder}
              className="w-full rounded-lg border border-slate-800 bg-[#111827] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
            />
          </div>

          <select
            aria-label={copy.servers.sortBy}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="cursor-pointer rounded-lg border border-slate-800 bg-[#111827] px-3 py-2 text-xs font-medium text-slate-200 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
          >
            <option value="country">{copy.servers.sortCountry}</option>
            <option value="ping">{copy.servers.sortPing}</option>
            <option value="load">{copy.servers.sortLoad}</option>
          </select>
        </div>
      </div>

      {/* High-density hairline table */}
      <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827]">
        {filteredServers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-base font-semibold text-slate-100">{copy.servers.emptyTitle}</p>
            <p className="mt-1 text-sm text-slate-400">{copy.servers.emptySub}</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegion('all');
              }}
              className="mt-4 cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {copy.servers.clearFilters}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800/90 text-xs font-medium text-slate-400">
                  <th className="py-3 px-5 text-start font-medium">{copy.common.country}</th>
                  <th className="py-3 px-4 text-start font-medium hidden sm:table-cell">
                    {copy.common.city}
                  </th>
                  <th className="py-3 px-4 text-start font-medium hidden md:table-cell">
                    {copy.common.region}
                  </th>
                  <th className="py-3 px-4 text-end font-medium">Ping</th>
                  <th className="py-3 px-4 text-end font-medium hidden sm:table-cell">
                    {copy.common.load}
                  </th>
                  <th className="py-3 px-4 text-start font-medium hidden lg:table-cell">
                    {copy.common.status}
                  </th>
                  <th className="py-3 px-5 text-end font-medium">{copy.common.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredServers.map((server) => {
                  const isActive = currentServerId === server.id && phase !== 'disconnected';
                  const isNext =
                    plan === 'free' && phase === 'connected' && nextServerId === server.id;
                  const loadColor =
                    server.loadPercent < 35
                      ? 'bg-emerald-500'
                      : server.loadPercent < 55
                        ? 'bg-amber-400'
                        : 'bg-rose-400';

                  return (
                    <tr
                      key={server.id}
                      className={`transition-colors hover:bg-slate-800/40 ${
                        isActive ? 'bg-emerald-500/[0.04]' : ''
                      }`}
                    >
                      <td className="py-3 px-5">
                        <div className="flex items-center gap-3">
                          <span
                            className="inline-flex h-7 w-8 shrink-0 items-center justify-center rounded border border-slate-700/80 bg-slate-900 font-mono text-[11px] font-semibold text-slate-300"
                            dir="ltr"
                          >
                            {server.code}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium text-slate-100 truncate">
                              {lang === 'ur' ? server.countryUr : server.countryEn}
                            </div>
                            <div className="text-xs text-slate-500 sm:hidden">
                              {lang === 'ur' ? server.cityUr : server.cityEn}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-300 hidden sm:table-cell whitespace-nowrap">
                        {lang === 'ur' ? server.cityUr : server.cityEn}
                      </td>

                      <td className="py-3 px-4 text-xs text-slate-400 hidden md:table-cell whitespace-nowrap">
                        {copy.regions[server.region]}
                      </td>

                      <td className="py-3 px-4 text-end font-mono text-xs tabular-nums text-slate-200 whitespace-nowrap" dir="ltr">
                        {server.basePingMs} {copy.common.ms}
                      </td>

                      <td className="py-3 px-4 text-end hidden sm:table-cell">
                        <div className="inline-flex items-center gap-2.5">
                          <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={`h-full rounded-full ${loadColor}`}
                              style={{ width: `${server.loadPercent}%` }}
                            />
                          </div>
                          <span className="w-8 font-mono text-xs tabular-nums text-slate-300" dir="ltr">
                            {server.loadPercent}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-xs hidden lg:table-cell whitespace-nowrap">
                        {isActive ? (
                          <span
                            className={`font-semibold ${
                              plan === 'premium' ? 'text-amber-300' : 'text-emerald-400'
                            }`}
                          >
                            {plan === 'premium'
                              ? copy.servers.lockedLabel
                              : copy.servers.activeLabel}
                          </span>
                        ) : isNext ? (
                          <span className="font-medium text-sky-300">
                            {copy.servers.nextQueued}
                          </span>
                        ) : (
                          <span className="text-slate-500">
                            {plan === 'free' ? copy.servers.rotatingPool : server.protocol}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-5 text-end whitespace-nowrap">
                        {isActive && plan === 'premium' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {copy.servers.lockedLabel}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectServer(server)}
                            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                              plan === 'premium'
                                ? 'border border-amber-500/40 bg-amber-500/12 text-amber-200 hover:bg-amber-500/20'
                                : 'border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white'
                            }`}
                          >
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            {plan === 'premium'
                              ? copy.servers.lockFixed
                              : copy.servers.unlockPro}
                          </button>
                        )}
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
