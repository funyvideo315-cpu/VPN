import { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { Lock } from 'lucide-react';
import { USER_HOME_COORDINATES, VPN_SERVERS } from '../data/servers';
import type { CopyDictionary } from '../data/i18n';
import type { ConnectionPhase, Language, PlanTier, VpnServer } from '../types/vpn';

interface WorldMapProps {
  currentServer: VpnServer | null;
  nextServer: VpnServer | null;
  phase: ConnectionPhase;
  plan: PlanTier;
  assignedIp: string | null;
  livePingMs: number | null;
  lang: Language;
  copy: CopyDictionary;
  onSelectServer: (server: VpnServer) => void;
}

const MAP_WIDTH = 840;
const MAP_HEIGHT = 440;

export function WorldMap({
  currentServer,
  nextServer,
  phase,
  plan,
  assignedIp,
  livePingMs,
  lang,
  copy,
  onSelectServer,
}: WorldMapProps) {
  const [hoveredServer, setHoveredServer] = useState<VpnServer | null>(null);

  const { landPaths, projection, pathGenerator, homePoint } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const countries = feature(topo, topo.objects.countries);

    const proj = geoNaturalEarth1()
      .scale(158)
      .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 24]);

    const generator = geoPath(proj);
    const paths = countries.features.map((feat, idx) => ({
      id: String(feat.id ?? idx),
      d: generator(feat) ?? '',
    }));

    const home = proj(USER_HOME_COORDINATES) ?? [MAP_WIDTH / 2, MAP_HEIGHT / 2];

    return {
      landPaths: paths,
      projection: proj,
      pathGenerator: generator,
      homePoint: home,
    };
  }, []);

  const routePath = useMemo(() => {
    if (!currentServer || phase === 'disconnected') return '';
    const lineGeo = {
      type: 'LineString' as const,
      coordinates: [USER_HOME_COORDINATES, currentServer.coordinates],
    };
    return pathGenerator(lineGeo) ?? '';
  }, [currentServer, phase, pathGenerator]);

  const previewPath = useMemo(() => {
    if (!nextServer || plan !== 'free' || phase !== 'connected') return '';
    const lineGeo = {
      type: 'LineString' as const,
      coordinates: [USER_HOME_COORDINATES, nextServer.coordinates],
    };
    return pathGenerator(lineGeo) ?? '';
  }, [nextServer, plan, phase, pathGenerator]);

  const isResetting = phase === 'resetting';
  const isConnected = phase === 'connected';
  const isConnecting = phase === 'connecting';

  const activeCountryName = currentServer
    ? lang === 'ur'
      ? currentServer.countryUr
      : currentServer.countryEn
    : null;
  const activeCityName = currentServer
    ? lang === 'ur'
      ? currentServer.cityUr
      : currentServer.cityEn
    : null;

  return (
    <section className="flex flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#111827] h-full">
      {/* Subtle top strip inside map frame */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-5 py-3.5 text-xs">
        <div className="flex items-center gap-2 text-slate-300">
          <span className="font-semibold text-slate-100">
            {isConnected && activeCountryName
              ? `${activeCountryName} · ${activeCityName}`
              : isResetting
                ? copy.dashboard.resetting
                : isConnecting
                  ? copy.dashboard.connecting
                  : `${VPN_SERVERS.length} ${copy.servers.countSuffix}`}
          </span>
          {plan === 'premium' && isConnected && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Lock className="h-3 w-3" aria-hidden="true" />
              {copy.servers.lockedLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-slate-400">
          <span className="whitespace-nowrap">
            {lang === 'ur' ? copy.dashboard.mapOrigin : 'Origin'}
          </span>
          {plan === 'free' && isConnected && nextServer && (
            <span className="whitespace-nowrap text-sky-300">
              {copy.dashboard.nextAutoServer}:{' '}
              <span className="font-medium">
                {lang === 'ur' ? nextServer.countryUr : nextServer.countryEn}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Accurate vector world map */}
      <div className="relative flex-1 min-h-[300px] sm:min-h-[360px] bg-[#0D1320] px-2 py-2 flex items-center justify-center">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="w-full h-full max-h-[430px] select-none"
          role="img"
          aria-label="Global VPN server map"
        >
          {/* Subtle latitude/longitude grid */}
          <defs>
            <pattern id="mapGrid" width="42" height="42" patternUnits="userSpaceOnUse">
              <path
                d="M 42 0 L 0 0 0 42"
                fill="none"
                stroke="rgba(148,163,184,0.045)"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="activeNodeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isResetting ? '#F59E0B' : '#10B981'} stopOpacity="0.48" />
              <stop offset="100%" stopColor={isResetting ? '#F59E0B' : '#10B981'} stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#mapGrid)" />

          {/* Country landmasses */}
          <g>
            {landPaths.map((country) => (
              <path
                key={country.id}
                d={country.d}
                fill="#192335"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="0.6"
              />
            ))}
          </g>

          {/* Subtle dashed preview arc to next Free rotation country */}
          {previewPath && (
            <path
              d={previewPath}
              fill="none"
              stroke="rgba(56, 189, 248, 0.28)"
              strokeWidth="1.25"
              strokeDasharray="4 6"
            />
          )}

          {/* Active VPN route arc */}
          {routePath && (
            <>
              <path
                d={routePath}
                fill="none"
                stroke={isResetting ? 'rgba(245, 158, 11, 0.35)' : 'rgba(16, 185, 129, 0.28)'}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d={routePath}
                fill="none"
                stroke={isResetting ? '#F59E0B' : '#10B981'}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray={isConnected ? '6 6' : '3 5'}
                className={isConnected || isResetting || isConnecting ? 'animate-route-dash' : ''}
              />
            </>
          )}

          {/* Origin marker */}
          <g transform={`translate(${homePoint[0]}, ${homePoint[1]})`}>
            <circle r="4" fill="#E2E8F0" stroke="#0B0F17" strokeWidth="1.5" />
            <circle r="9" fill="none" stroke="rgba(226, 232, 240, 0.32)" strokeWidth="1" />
          </g>

          {/* 24 global server nodes */}
          {VPN_SERVERS.map((server) => {
            const point = projection(server.coordinates);
            if (!point) return null;
            const isActive = currentServer?.id === server.id && phase !== 'disconnected';
            const isNext =
              plan === 'free' && phase === 'connected' && nextServer?.id === server.id;
            const isHovered = hoveredServer?.id === server.id;

            return (
              <g
                key={server.id}
                transform={`translate(${point[0]}, ${point[1]})`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredServer(server)}
                onMouseLeave={() => setHoveredServer(null)}
                onClick={() => onSelectServer(server)}
              >
                {isActive && <circle r="20" fill="url(#activeNodeGlow)" />}
                <circle r="11" fill="transparent" />
                {isActive ? (
                  <>
                    <circle
                      r="6"
                      fill={isResetting ? '#F59E0B' : '#10B981'}
                      stroke="#0B0F17"
                      strokeWidth="2"
                    />
                    <circle
                      r="10.5"
                      fill="none"
                      stroke={isResetting ? '#F59E0B' : '#10B981'}
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                    />
                  </>
                ) : isNext ? (
                  <>
                    <circle r="4.5" fill="#38BDF8" stroke="#0B0F17" strokeWidth="1.5" />
                    <circle r="8" fill="none" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
                  </>
                ) : (
                  <circle
                    r={isHovered ? 4.8 : 3.2}
                    fill={isHovered ? '#F8FAFC' : '#64748B'}
                    stroke="#0B0F17"
                    strokeWidth="1"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Interactive hover tooltip */}
        {hoveredServer && (
          <div
            className="pointer-events-none absolute top-4 left-4 rounded-lg border border-slate-700/90 bg-[#0B0F17]/95 px-3.5 py-2.5 text-xs shadow-lg"
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
          >
            <div className="flex items-center gap-2 font-semibold text-slate-100">
              <span className="font-mono text-[11px] text-slate-400" dir="ltr">
                {hoveredServer.code}
              </span>
              <span>{lang === 'ur' ? hoveredServer.countryUr : hoveredServer.countryEn}</span>
            </div>
            <div className="mt-0.5 text-slate-400">
              {lang === 'ur' ? hoveredServer.cityUr : hoveredServer.cityEn}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-300" dir="ltr">
                {hoveredServer.basePingMs} {copy.common.ms}
              </span>
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              <span className="font-mono tabular-nums text-slate-300" dir="ltr">
                {hoveredServer.loadPercent}% {copy.common.load}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-emerald-400">
              {currentServer?.id === hoveredServer.id && phase !== 'disconnected'
                ? plan === 'premium'
                  ? copy.servers.lockedLabel
                  : copy.servers.activeLabel
                : nextServer?.id === hoveredServer.id && plan === 'free' && phase === 'connected'
                  ? `${copy.dashboard.nextAutoServer}`
                  : plan === 'premium'
                    ? copy.servers.lockFixed
                    : copy.servers.unlockPro}
            </div>
          </div>
        )}
      </div>

      {/* Bottom info strip inside map card */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-slate-800/80 px-5 py-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            {copy.common.ip}:{' '}
            <span className="font-mono tabular-nums text-slate-100" dir="ltr">
              {assignedIp && phase !== 'disconnected' ? assignedIp : '—'}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            |
          </span>
          <span>
            {copy.common.protocol}:{' '}
            <span className="font-mono text-slate-200" dir="ltr">
              {currentServer && phase !== 'disconnected' ? currentServer.protocol : 'WireGuard'}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-700">
            |
          </span>
          <span>
            Ping:{' '}
            <span className="font-mono tabular-nums text-slate-100" dir="ltr">
              {livePingMs && isConnected ? `${livePingMs} ${copy.common.ms}` : '—'}
            </span>
          </span>
        </div>

        <span className="text-slate-500">
          {isConnected ? copy.dashboard.mapActiveHint : copy.dashboard.mapIdleHint}
        </span>
      </div>
    </section>
  );
}
