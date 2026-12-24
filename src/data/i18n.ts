import type { Language } from '../types/vpn';

export interface CopyDictionary {
  brand: string;
  nav: {
    dashboard: string;
    servers: string;
    history: string;
    plans: string;
  };
  header: {
    upgrade: string;
    managePlan: string;
  };
  common: {
    langSwitchLabel: string;
    freePlan: string;
    premiumPlan: string;
    simulationNotice: string;
    ms: string;
    load: string;
    country: string;
    city: string;
    region: string;
    status: string;
    action: string;
    ip: string;
    protocol: string;
    unlimited: string;
    close: string;
    cancel: string;
  };
  regions: {
    all: string;
    europe: string;
    americas: string;
    'asia-pacific': string;
    'middle-east': string;
  };
  dashboard: {
    connect: string;
    disconnect: string;
    connecting: string;
    connected: string;
    disconnected: string;
    resetting: string;
    freeRotationNote: string;
    premiumFixedNote: string;
    timeUntilReset: string;
    fixedSessionLabel: string;
    fixedSessionSub: string;
    nextAutoServer: string;
    resetNow: string;
    timerSpeedLabel: string;
    speedReal: string;
    speedFast: string;
    speedTurbo: string;
    resetStepDisconnecting: string;
    resetStepSelecting: string;
    resetStepReconnecting: string;
    changeFixedServer: string;
    metrics: {
      remainingTime: string;
      sessionElapsed: string;
      rotationsDone: string;
      availableCountries: string;
      currentVirtualIp: string;
    };
    recentSwitches: string;
    viewAllHistory: string;
    noRecentSwitches: string;
    cycleProgress: string;
    serversVisitedSuffix: string;
    mapOrigin: string;
    mapActiveHint: string;
    mapIdleHint: string;
  };
  servers: {
    title: string;
    subtitleFree: string;
    subtitlePremium: string;
    searchPlaceholder: string;
    sortBy: string;
    sortCountry: string;
    sortPing: string;
    sortLoad: string;
    emptyTitle: string;
    emptySub: string;
    clearFilters: string;
    activeLabel: string;
    lockedLabel: string;
    rotatingPool: string;
    connectHere: string;
    lockFixed: string;
    unlockPro: string;
    nextQueued: string;
    countSuffix: string;
  };
  history: {
    title: string;
    subtitle: string;
    filterAll: string;
    filterAuto: string;
    filterManual: string;
    filterInitial: string;
    exportCsv: string;
    clearAll: string;
    confirmClear: string;
    emptyTitle: string;
    emptySub: string;
    goConnect: string;
    colTime: string;
    colRoute: string;
    colIp: string;
    colPlan: string;
    colTrigger: string;
    colDuration: string;
    colPing: string;
    triggers: {
      initial: string;
      'auto-5m': string;
      manual: string;
      'plan-change': string;
    };
  };
  plans: {
    title: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    saveBadge: string;
    perMonth: string;
    freeTitle: string;
    freeTagline: string;
    freePrice: string;
    freeCurrentCta: string;
    freeSwitchCta: string;
    premiumTitle: string;
    premiumTagline: string;
    premiumMonthlyPrice: string;
    premiumYearlyPrice: string;
    premiumUpgradeCta: string;
    premiumCurrentCta: string;
    demoNote: string;
    comparisonTitle: string;
    featureCol: string;
    features: Array<{
      name: string;
      free: string;
      premium: string;
    }>;
    modalLockTitle: string;
    modalLockBody: string;
    modalLockConfirm: string;
    selectServerLabel: string;
    freeBullets: string[];
    premiumBullets: string[];
  };
}

export const COPY: Record<Language, CopyDictionary> = {
  ur: {
    brand: 'RelayShift',
    nav: {
      dashboard: 'کنکشن',
      servers: 'سرورز',
      history: 'ہسٹری',
      plans: 'پلانز',
    },
    header: {
      upgrade: 'پریمیم لیں',
      managePlan: 'پریمیم فعال',
    },
    common: {
      langSwitchLabel: 'English',
      freePlan: 'فری پلان',
      premiumPlan: 'پریمیم پلان',
      simulationNotice:
        'یہ براؤزر میں چلنے والا انٹرایکٹو VPN سیمولیشن پروٹوٹائپ ہے۔ ویب براؤزرز سسٹم لیول نیٹ ورک ٹنل تبدیل نہیں کر سکتے۔',
      ms: 'ms',
      load: 'لوڈ',
      country: 'ملک',
      city: 'شہر',
      region: 'خطہ',
      status: 'حالت',
      action: 'عمل',
      ip: 'ورچوئل IP',
      protocol: 'پروٹوکول',
      unlimited: 'لامحدود',
      close: 'بند کریں',
      cancel: 'منسوخ',
    },
    regions: {
      all: 'تمام ممالک',
      europe: 'یورپ',
      americas: 'امریکہ',
      'asia-pacific': 'ایشیا پیسیفک',
      'middle-east': 'مشرقِ وسطیٰ',
    },
    dashboard: {
      connect: 'VPN آن کریں',
      disconnect: 'بند کریں',
      connecting: 'کنکٹ ہو رہا ہے...',
      connected: 'متصل ہے',
      disconnected: 'منقطع',
      resetting: 'آٹو ری سیٹ ہو رہا ہے...',
      freeRotationNote: 'فری پلان · ہر 5 منٹ بعد خودکار ری سیٹ اور نیا ملک',
      premiumFixedNote: 'پریمیم پلان · فکسڈ ملک لاک ہے، ری سیٹ نہیں ہو گا',
      timeUntilReset: 'اگلے آٹو ری سیٹ میں باقی وقت',
      fixedSessionLabel: 'فکسڈ کنکشن فعال',
      fixedSessionSub: 'کوئی 5 منٹ کی حد نہیں — یہی IP مستقل رہے گا',
      nextAutoServer: 'اگلا ملک',
      resetNow: 'ابھی ری سیٹ ٹیسٹ کریں',
      timerSpeedLabel: 'ٹائمر رفتار',
      speedReal: '1× اصل (5 منٹ)',
      speedFast: '15× ڈیمو',
      speedTurbo: '30× تیز',
      resetStepDisconnecting: 'پچھلا کنکشن منقطع کیا جا رہا ہے',
      resetStepSelecting: 'دوسرے ملک کا نیا سرور اور IP منتخب ہو رہا ہے',
      resetStepReconnecting: 'نئے ملک سے دوبارہ کنکٹ کیا جا رہا ہے',
      changeFixedServer: 'فکسڈ ملک تبدیل کریں',
      metrics: {
        remainingTime: 'باقی وقت',
        sessionElapsed: 'سیشن کا دورانیہ',
        rotationsDone: 'آٹو ری سیٹس',
        availableCountries: 'دستیاب ممالک',
        currentVirtualIp: 'موجودہ ورچوئل IP',
      },
      recentSwitches: 'حالیہ سرور تبدیلیاں',
      viewAllHistory: 'مکمل ہسٹری دیکھیں',
      noRecentSwitches: 'ابھی کوئی کنکشن لاگ نہیں ہے — VPN آن کریں۔',
      cycleProgress: 'مکمل روٹیشن سائیکل',
      serversVisitedSuffix: 'ممالک مکمل',
      mapOrigin: 'آپ کی لوکیشن',
      mapActiveHint: 'کسی بھی ملک کے پوائنٹ پر ہوور کریں یا پریمیم میں فکسڈ لاک کریں',
      mapIdleHint: 'شروع کرنے کے لیے دائیں جانب VPN آن کریں کا بٹن دبائیں',
    },
    servers: {
      title: '24 عالمی VPN سرورز',
      subtitleFree:
        'فری پلان میں تمام 24 ممالک خودکار روٹیشن میں چلتے ہیں اور ہر 5 منٹ بعد نیا ملک لگتا ہے۔ کسی ایک ملک کو مستقل فکس کرنے کے لیے پریمیم لیں۔',
      subtitlePremium:
        'پریمیم فعال ہے — کسی بھی ایک ملک کو منتخب کر کے مستقل فکس کر لیں۔ آپ کا IP خودکار ری سیٹ نہیں ہو گا۔',
      searchPlaceholder: 'ملک یا شہر تلاش کریں...',
      sortBy: 'ترتیب',
      sortCountry: 'ملک (A-Z)',
      sortPing: 'کم پنگ (تیز)',
      sortLoad: 'کم لوڈ',
      emptyTitle: 'کوئی سرور نہیں ملا',
      emptySub: 'اپنی تلاش یا خطے کا فلٹر تبدیل کر کے دوبارہ دیکھیں۔',
      clearFilters: 'فلٹر صاف کریں',
      activeLabel: 'فعال',
      lockedLabel: 'فکسڈ لاک',
      rotatingPool: '5 منٹ روٹیشن',
      connectHere: 'یہاں فکس کریں',
      lockFixed: 'فکس کریں',
      unlockPro: 'فکس (پریمیم)',
      nextQueued: 'اگلا',
      countSuffix: 'سرورز',
    },
    history: {
      title: 'کنکشن اور ری سیٹ ہسٹری',
      subtitle: 'ہر کنکشن، 5 منٹ بعد آٹو ری سیٹ اور ملک کی تبدیلی کا مکمل ریکارڈ۔',
      filterAll: 'تمام',
      filterAuto: 'آٹو ری سیٹ (5 منٹ)',
      filterManual: 'دستی تبدیلی',
      filterInitial: 'پہلا کنکشن',
      exportCsv: 'CSV ڈاؤن لوڈ',
      clearAll: 'ریکارڈ صاف کریں',
      confirmClear: 'دوبارہ کلک کر کے تصدیق کریں',
      emptyTitle: 'ابھی کوئی ریکارڈ موجود نہیں',
      emptySub: 'جب آپ VPN آن کریں گے یا 5 منٹ بعد خودکار ری سیٹ ہو گا تو تمام تفصیل یہاں نظر آئے گی۔',
      goConnect: 'کنکشن پر جائیں',
      colTime: 'وقت',
      colRoute: 'ملک کی تبدیلی',
      colIp: 'ورچوئل IP',
      colPlan: 'پلان',
      colTrigger: 'وجہ',
      colDuration: 'مدت',
      colPing: 'پنگ',
      triggers: {
        initial: 'شروع کیا',
        'auto-5m': '5 منٹ آٹو ری سیٹ',
        manual: 'دستی تبدیلی',
        'plan-change': 'پلان تبدیلی',
      },
    },
    plans: {
      title: 'فری اور پریمیم پلان کا موازنہ',
      subtitle:
        'فری پلان میں 24 ممالک ہر 5 منٹ بعد خودکار بدلتے ہیں۔ پریمیم میں آپ کو کوئی ایک فکسڈ ملک مستقل ملتا ہے۔',
      monthly: 'ماہانہ',
      yearly: 'سالانہ',
      saveBadge: '33% بچت',
      perMonth: '/ماہ',
      freeTitle: 'فری پلان',
      freeTagline: 'عارضی براؤزنگ اور مختلف ممالک کے آٹو روٹیشن کے لیے',
      freePrice: '$0',
      freeCurrentCta: 'موجودہ فعال پلان',
      freeSwitchCta: 'فری پلان پر واپس جائیں',
      premiumTitle: 'پریمیم پلان',
      premiumTagline: 'ایک ہی مستقل، فکسڈ ملک اور بلاتعطل کنکشن کے لیے',
      premiumMonthlyPrice: '$9',
      premiumYearlyPrice: '$6',
      premiumUpgradeCta: 'پریمیم آزمائیں (ڈیمو)',
      premiumCurrentCta: 'پریمیم فعال ہے',
      demoNote: 'یہ انٹرایکٹو ڈیمو ہے — بغیر ادائیگی کے فوراً دونوں پلانز ٹیسٹ کریں۔',
      comparisonTitle: 'تفصیلی موازنہ',
      featureCol: 'خصوصیت',
      features: [
        { name: 'دستیاب VPN ممالک', free: '24 ممالک (روٹیشن پول)', premium: '24 ممالک (فکسڈ انتخاب)' },
        { name: 'ایک کنکشن کی مدت', free: 'صرف 5 منٹ', premium: 'لامحدود (کوئی ٹائم لمٹ نہیں)' },
        { name: 'آٹو ری سیٹ اور ملک کی تبدیلی', free: 'ہر 5 منٹ بعد خودکار', premium: 'کبھی نہیں — مستقل فکسڈ' },
        { name: 'ایک فکسڈ ملک لاک کرنے کی سہولت', free: 'نہیں', premium: 'ہاں (Dedicated IP)' },
        { name: 'ری کنکٹ پروٹوکول', free: 'WireGuard / OpenVPN', premium: 'ترجیحی WireGuard' },
      ],
      modalLockTitle: 'فکسڈ ملک صرف پریمیم میں دستیاب ہے',
      modalLockBody:
        'فری پلان میں تمام 24 ممالک ہر 5 منٹ بعد خودکار ری سیٹ ہو کر بدلتے رہتے ہیں۔ اس منتخب ملک کو مستقل فکس کرنے کے لیے پریمیم فعال کریں۔',
      modalLockConfirm: 'پریمیم فعال کر کے فکس کریں',
      selectServerLabel: 'منتخب ملک',
      freeBullets: [
        'تمام 24 عالمی ممالک شامل ہیں',
        'ہر 5 منٹ بعد خودکار آف ہو کر نیا ملک کنکٹ',
        'مکمل روٹیشن سائیکل بغیر دہرائے',
        'ہر ری سیٹ پر نیا ورچوئل IP',
      ],
      premiumBullets: [
        'کسی بھی ایک ملک کو مستقل فکس کریں',
        'کوئی 5 منٹ کی پابندی یا آٹو ری سیٹ نہیں',
        'مخصوص Dedicated Static IP',
        'جب چاہیں دستی طور پر ملک بدلیں',
      ],
    },
  },
  en: {
    brand: 'RelayShift',
    nav: {
      dashboard: 'Connection',
      servers: 'Servers',
      history: 'History',
      plans: 'Plans',
    },
    header: {
      upgrade: 'Upgrade to Pro',
      managePlan: 'Premium Active',
    },
    common: {
      langSwitchLabel: 'اردو',
      freePlan: 'Free Plan',
      premiumPlan: 'Premium Plan',
      simulationNotice:
        'Interactive VPN simulation prototype running in the browser. Standard web apps cannot route OS-level network tunnels.',
      ms: 'ms',
      load: 'Load',
      country: 'Country',
      city: 'City',
      region: 'Region',
      status: 'Status',
      action: 'Action',
      ip: 'Virtual IP',
      protocol: 'Protocol',
      unlimited: 'Unlimited',
      close: 'Close',
      cancel: 'Cancel',
    },
    regions: {
      all: 'All Regions',
      europe: 'Europe',
      americas: 'Americas',
      'asia-pacific': 'Asia-Pacific',
      'middle-east': 'Middle East',
    },
    dashboard: {
      connect: 'Connect VPN',
      disconnect: 'Disconnect',
      connecting: 'Connecting...',
      connected: 'Connected',
      disconnected: 'Disconnected',
      resetting: 'Auto-resetting...',
      freeRotationNote: 'Free plan · Auto-resets to a new country every 5:00',
      premiumFixedNote: 'Premium plan · Fixed country locked with no reset',
      timeUntilReset: 'Time until auto-reset',
      fixedSessionLabel: 'Fixed location active',
      fixedSessionSub: 'No 5-minute reset limit — this IP stays locked',
      nextAutoServer: 'Next country',
      resetNow: 'Test Reset Now',
      timerSpeedLabel: 'Timer speed',
      speedReal: '1× Real (5m)',
      speedFast: '15× Demo',
      speedTurbo: '30× Turbo',
      resetStepDisconnecting: 'Disconnecting previous tunnel',
      resetStepSelecting: 'Assigning new country server & virtual IP',
      resetStepReconnecting: 'Reconnecting to the new country',
      changeFixedServer: 'Change Fixed Server',
      metrics: {
        remainingTime: 'Time Remaining',
        sessionElapsed: 'Session Duration',
        rotationsDone: 'Auto-Resets',
        availableCountries: 'Global Countries',
        currentVirtualIp: 'Assigned Virtual IP',
      },
      recentSwitches: 'Recent server switches',
      viewAllHistory: 'View full history',
      noRecentSwitches: 'No connections logged yet — click Connect VPN to start.',
      cycleProgress: 'Rotation cycle progress',
      serversVisitedSuffix: 'countries visited',
      mapOrigin: 'Your baseline location',
      mapActiveHint: 'Hover any country node, or upgrade to lock a fixed location',
      mapIdleHint: 'Click Connect VPN to start a 5-minute rotating or fixed session',
    },
    servers: {
      title: '24 Global VPN Servers',
      subtitleFree:
        'On Free, all 24 countries rotate automatically every 5 minutes. Upgrade to Premium to lock onto any single country permanently.',
      subtitlePremium:
        'Premium active — select any country below to lock it as your fixed dedicated VPN server with zero auto-resets.',
      searchPlaceholder: 'Search country or city...',
      sortBy: 'Sort',
      sortCountry: 'Country (A-Z)',
      sortPing: 'Lowest ping',
      sortLoad: 'Lowest load',
      emptyTitle: 'No servers match',
      emptySub: 'Try clearing your search query or switching the region filter.',
      clearFilters: 'Clear filters',
      activeLabel: 'Active',
      lockedLabel: 'Fixed Lock',
      rotatingPool: '5m rotation',
      connectHere: 'Lock here',
      lockFixed: 'Lock Fixed',
      unlockPro: 'Lock (Pro)',
      nextQueued: 'Next',
      countSuffix: 'servers',
    },
    history: {
      title: 'Connection & Reset History',
      subtitle: 'Complete log of every initial connection, 5-minute auto-reset, and server switch.',
      filterAll: 'All',
      filterAuto: 'Auto-Reset (5m)',
      filterManual: 'Manual switch',
      filterInitial: 'Initial connect',
      exportCsv: 'Export CSV',
      clearAll: 'Clear log',
      confirmClear: 'Click again to confirm',
      emptyTitle: 'No connection history yet',
      emptySub: 'Once you connect or complete a 5-minute auto-reset, every switch will appear here.',
      goConnect: 'Go to Connection',
      colTime: 'Time',
      colRoute: 'Route change',
      colIp: 'Virtual IP',
      colPlan: 'Plan',
      colTrigger: 'Trigger',
      colDuration: 'Duration',
      colPing: 'Ping',
      triggers: {
        initial: 'Initial connect',
        'auto-5m': '5m auto-reset',
        manual: 'Manual switch',
        'plan-change': 'Plan change',
      },
    },
    plans: {
      title: 'Free vs. Premium Plans',
      subtitle:
        'Free rotates through 24+ countries every 5 minutes. Premium gives you one fixed, dedicated country without resets.',
      monthly: 'Monthly',
      yearly: 'Yearly',
      saveBadge: 'Save 33%',
      perMonth: '/mo',
      freeTitle: 'Free Plan',
      freeTagline: 'For short sessions with automatic multi-country rotation',
      freePrice: '$0',
      freeCurrentCta: 'Current active plan',
      freeSwitchCta: 'Switch back to Free',
      premiumTitle: 'Premium Plan',
      premiumTagline: 'For uninterrupted access on a single fixed country & IP',
      premiumMonthlyPrice: '$9',
      premiumYearlyPrice: '$6',
      premiumUpgradeCta: 'Activate Premium (Demo)',
      premiumCurrentCta: 'Premium active',
      demoNote: 'Interactive demo — toggle between Free and Premium instantly with no payment required.',
      comparisonTitle: 'Feature comparison',
      featureCol: 'Feature',
      features: [
        { name: 'Global VPN locations', free: '24 countries (auto-pool)', premium: '24 countries (fixed pick)' },
        { name: 'Session duration before reset', free: '5 minutes', premium: 'Unlimited (never resets)' },
        { name: 'Auto-reset & country switch', free: 'Automatic every 5:00', premium: 'Disabled — stays fixed' },
        { name: 'Lock one fixed country', free: 'Not available', premium: 'Included (Dedicated IP)' },
        { name: 'Protocol priority', free: 'WireGuard / OpenVPN', premium: 'Priority WireGuard' },
      ],
      modalLockTitle: 'Fixed location requires Premium',
      modalLockBody:
        'Free sessions automatically disconnect and switch to another country every 5 minutes across all 24 servers. Activate Premium to lock this server permanently.',
      modalLockConfirm: 'Activate Premium & Lock',
      selectServerLabel: 'Selected server',
      freeBullets: [
        'All 24 global country locations included',
        'Auto-disconnects & switches country every 5:00',
        'Cycles cleanly without immediate repeats',
        'Fresh virtual IP on every reset',
      ],
      premiumBullets: [
        'Lock any single country as your fixed VPN',
        'Zero 5-minute limits or auto-resets',
        'Dedicated static virtual IP address',
        'Manually switch countries anytime',
      ],
    },
  },
};

export function formatDurationMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  if (safe >= 3600) {
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return formatDurationMMSS(safe);
}

export function formatClockTime(timestamp: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'ur' ? 'ur-PK' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(timestamp));
}
