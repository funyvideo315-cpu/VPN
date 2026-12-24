import { Lock, X } from 'lucide-react';
import type { CopyDictionary } from '../data/i18n';
import type { Language, VpnServer } from '../types/vpn';

interface LockUpgradeModalProps {
  server: VpnServer | null;
  lang: Language;
  copy: CopyDictionary;
  onClose: () => void;
  onConfirmUpgradeAndLock: (server: VpnServer) => void;
}

export function LockUpgradeModal({
  server,
  lang,
  copy,
  onClose,
  onConfirmUpgradeAndLock,
}: LockUpgradeModalProps) {
  if (!server) return null;

  const countryName = lang === 'ur' ? server.countryUr : server.countryEn;
  const cityName = lang === 'ur' ? server.cityUr : server.cityEn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-700/90 bg-[#111827] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/35 bg-amber-500/12 text-amber-300">
              <Lock className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 id="lock-modal-title" className="text-base font-semibold text-slate-50">
              {copy.plans.modalLockTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.common.close}
            className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">{copy.plans.modalLockBody}</p>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-800 bg-[#0B0F17] px-4 py-3 text-sm">
          <div>
            <div className="text-xs text-slate-400">{copy.plans.selectServerLabel}</div>
            <div className="mt-0.5 font-semibold text-slate-100">
              {countryName} · {cityName}
            </div>
          </div>
          <div className="text-end font-mono text-xs text-amber-300" dir="ltr">
            <div>{server.dedicatedIp}</div>
            <div className="text-slate-400">
              {server.basePingMs} {copy.common.ms}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            {copy.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => onConfirmUpgradeAndLock(server)}
            className="cursor-pointer rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
          >
            {copy.plans.modalLockConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
