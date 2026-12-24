export type Language = 'ur' | 'en';

export type PlanTier = 'free' | 'premium';

export type AppView = 'dashboard' | 'servers' | 'history' | 'plans';

export type RegionId = 'all' | 'europe' | 'americas' | 'asia-pacific' | 'middle-east';

export type ConnectionPhase = 'disconnected' | 'connecting' | 'connected' | 'resetting';

export type ResetStep = 'disconnecting' | 'selecting' | 'reconnecting';

export type SwitchTrigger = 'initial' | 'auto-5m' | 'manual' | 'plan-change';

export type TimerSpeed = 1 | 15 | 30;

export interface VpnServer {
  id: string;
  code: string; // ISO 3166-1 alpha-2
  countryEn: string;
  countryUr: string;
  cityEn: string;
  cityUr: string;
  region: Exclude<RegionId, 'all'>;
  coordinates: [number, number]; // [lon, lat]
  ipPrefix: string; // e.g., "198.51.100"
  dedicatedIp: string; // Fixed IP shown on Premium
  basePingMs: number;
  loadPercent: number;
  protocol: 'WireGuard' | 'OpenVPN';
}

export interface SessionHistoryEntry {
  id: string;
  timestamp: number;
  serverId: string;
  previousServerId: string | null;
  assignedIp: string;
  plan: PlanTier;
  trigger: SwitchTrigger;
  durationSec: number;
  pingMs: number;
}
