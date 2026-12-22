import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  Calendar,
  Camera,
  Check,
  ClipboardCheck,
  ClipboardPlus,
  Copy,
  Download,
  ExternalLink,
  Eye,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  Menu,
  MessageSquarePlus,
  Share2,
  ShieldCheck,
  Trees,
  Wrench,
  X,
} from 'lucide-react';
import {
  CONTRACT_PROFILE,
  INITIAL_ASSETS,
  INITIAL_FEEDBACK,
  INITIAL_LOGS,
  INITIAL_SCHEDULE,
  MAP_CENTER,
} from './data/seedData';
import type {
  FeedbackStatus,
  GeoAsset,
  HoaFeedbackItem,
  MonthlyTemplateRow,
  RoleMode,
  ServiceLog,
} from './types';
import {
  csvEscape,
  formatShortDate,
  formatTimeAgo,
  googleDirectionsUrl,
  googleEarthUrl,
} from './utils/geo';
import { InteractiveMapView } from './components/InteractiveMapView';
import { ScheduleView } from './components/ScheduleView';
import { ScopeView } from './components/ScopeView';
import { HoaFeedbackView } from './components/HoaFeedbackView';
import { ContractContactsView } from './components/ContractContactsView';
import { ServiceLogModal } from './components/ServiceLogModal';
import { ShareLinksModal } from './components/ShareLinksModal';
import { AddPinModal } from './components/AddPinModal';

type NavTab =
  | 'overview'
  | 'map'
  | 'schedule'
  | 'scope'
  | 'feedback'
  | 'assets'
  | 'logs'
  | 'contract';

const STORAGE_KEY = 'westwind_grounds_os_v3';

function readInitialRole(): RoleMode {
  const params = new URLSearchParams(window.location.search);
  const m = params.get('mode');
  if (m === 'admin' || m === 'provider' || m === 'board') return m;
  return 'board';
}

interface PersistedState {
  assets: GeoAsset[];
  schedule: MonthlyTemplateRow[];
  logs: ServiceLog[];
  feedback: HoaFeedbackItem[];
}

function loadPersisted(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        assets: INITIAL_ASSETS,
        schedule: INITIAL_SCHEDULE,
        logs: INITIAL_LOGS,
        feedback: INITIAL_FEEDBACK,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      assets: Array.isArray(parsed.assets) && parsed.assets.length ? parsed.assets : INITIAL_ASSETS,
      schedule:
        Array.isArray(parsed.schedule) && parsed.schedule.length
          ? parsed.schedule
          : INITIAL_SCHEDULE,
      logs: Array.isArray(parsed.logs) ? parsed.logs : INITIAL_LOGS,
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : INITIAL_FEEDBACK,
    };
  } catch {
    return {
      assets: INITIAL_ASSETS,
      schedule: INITIAL_SCHEDULE,
      logs: INITIAL_LOGS,
      feedback: INITIAL_FEEDBACK,
    };
  }
}

export function App() {
  const [role, setRole] = useState<RoleMode>(() => readInitialRole());
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [state, setState] = useState<PersistedState>(() => loadPersisted());
  const [toast, setToast] = useState<string | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<GeoAsset | null>(null);
  const [mapFocus, setMapFocus] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  const [logModal, setLogModal] = useState<{ open: boolean; asset: GeoAsset | null }>({
    open: false,
    asset: null,
  });
  const [shareOpen, setShareOpen] = useState(false);
  const [dropPin, setDropPin] = useState<{ open: boolean; lat: number; lng: number }>({
    open: false,
    lat: MAP_CENTER[0],
    lng: MAP_CENTER[1],
  });
  const [assetFilter, setAssetFilter] = useState<string>('all');
  const [logFilter, setLogFilter] = useState<string>('all');
  const [copiedRoleLink, setCopiedRoleLink] = useState<RoleMode | null>(null);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4200);
  };

  const switchRole = (next: RoleMode) => {
    setRole(next);
    const url = new URL(window.location.href);
    url.searchParams.set('mode', next);
    if (next === 'board') url.searchParams.set('token', 'WW-BOARD-2027');
    else if (next === 'provider') url.searchParams.set('token', 'WW-CREW-01');
    else url.searchParams.delete('token');
    window.history.replaceState({}, '', url.toString());
    showToast(
      next === 'board'
        ? 'Switched to SpectrumAM / Board Read-Only View'
        : next === 'provider'
          ? 'Switched to Field Crew Mode'
          : 'Switched to Operations Admin Mode'
    );
  };

  const totalCompletedVisits = useMemo(
    () => state.schedule.reduce((s, r) => s + r.completedVisits, 0),
    [state.schedule]
  );

  const confirmOnSiteCount = useMemo(
    () => state.assets.filter((a) => a.status === 'confirm_on_site').length,
    [state.assets]
  );

  const handleJumpToMap = (lat: number, lng: number) => {
    setActiveTab('map');
    setMapFocus({ lat, lng, zoom: 18 });
  };

  const handleSaveLog = (payload: Omit<ServiceLog, 'id' | 'timestamp'>) => {
    const newLog: ServiceLog = {
      ...payload,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      assets: prev.assets.map((a) =>
        a.id === payload.assetId
          ? {
              ...a,
              lastServiced: newLog.timestamp.slice(0, 10),
              status: payload.status === 'issue_flagged' ? 'issue' : 'completed',
            }
          : a
      ),
      logs: [newLog, ...prev.logs],
    }));
    showToast(`Saved GPS-verified log for ${payload.assetCode}`);
  };

  const handleSaveNewPin = (asset: GeoAsset) => {
    setState((prev) => ({ ...prev, assets: [...prev.assets, asset] }));
    showToast(`Added GPS pin ${asset.code} — ${asset.name}`);
  };

  const handleAdjustCompleted = (monthId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      schedule: prev.schedule.map((row) =>
        row.id === monthId
          ? { ...row, completedVisits: Math.max(0, row.completedVisits + delta) }
          : row
      ),
    }));
  };

  const handleExportCsv = () => {
    const header = [
      'Timestamp',
      'Asset Code',
      'Asset Name',
      'Service Type',
      'Status',
      'Visit #',
      'Mulch (cu yd)',
      'Trees Pruned',
      'Crew',
      'Technician',
      'GPS Lat',
      'GPS Lng',
      'Notes',
    ];
    const rows = state.logs.map((l) => [
      l.timestamp,
      l.assetCode,
      l.assetName,
      l.serviceType,
      l.status,
      l.visitNumber ?? '',
      l.mulchCuYd ?? '',
      l.treesPruned ?? '',
      l.crewName,
      l.technician,
      l.gpsLat,
      l.gpsLng,
      l.notes,
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `westwind-grounds-os-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Westwind service logs CSV');
  };

  const handleResetDemo = () => {
    setState({
      assets: INITIAL_ASSETS,
      schedule: INITIAL_SCHEDULE,
      logs: INITIAL_LOGS,
      feedback: INITIAL_FEEDBACK,
    });
    localStorage.removeItem(STORAGE_KEY);
    showToast('Reset to Westwind Community baseline');
  };

  const handleSubmitFeedback = (
    payload: Omit<HoaFeedbackItem, 'id' | 'createdAt' | 'updatedAt' | 'status'>
  ) => {
    const now = new Date().toISOString();
    const newItem: HoaFeedbackItem = {
      ...payload,
      id: `fb-${Date.now()}`,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({
      ...prev,
      feedback: [newItem, ...prev.feedback],
    }));
    showToast(`Submitted HOA feedback for ${payload.assetCode}`);
  };

  const handleUpdateFeedbackStatus = (
    id: string,
    status: FeedbackStatus,
    adminNote?: string
  ) => {
    setState((prev) => ({
      ...prev,
      feedback: prev.feedback.map((item) =>
        item.id === id
          ? { ...item, status, adminNote, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
    showToast(`Updated feedback status to ${status.replace(/_/g, ' ')}`);
  };

  const copyPortalLink = async (mode: RoleMode) => {
    const origin = window.location.origin;
    const url =
      mode === 'provider'
        ? `${origin}/?mode=provider&token=WW-CREW-01`
        : mode === 'board'
          ? `${origin}/?mode=board&token=WW-BOARD-2027`
          : `${origin}/?mode=admin`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedRoleLink(mode);
      showToast(`Copied ${mode === 'provider' ? 'Service Provider' : mode === 'board' ? 'HOA Feedback' : 'Admin'} link`);
      setTimeout(() => setCopiedRoleLink(null), 2000);
    } catch {
      showToast(url);
    }
  };

  const openFeedbackCount = useMemo(
    () => state.feedback.filter((f) => f.status !== 'resolved').length,
    [state.feedback]
  );

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'map', label: 'GPS & Earth Map', icon: <MapIcon className="w-4 h-4" /> },
    { id: 'schedule', label: '42-Visit Schedule', icon: <Calendar className="w-4 h-4" /> },
    { id: 'scope', label: 'Scope & Add-Ons', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'feedback', label: 'HOA Feedback', icon: <MessageSquarePlus className="w-4 h-4" /> },
    { id: 'assets', label: 'Entrance Pins', icon: <Trees className="w-4 h-4" /> },
    { id: 'logs', label: 'Service & Photos', icon: <Activity className="w-4 h-4" /> },
    { id: 'contract', label: 'Details & Contacts', icon: <Building2 className="w-4 h-4" /> },
  ];

  const displayedAssets = state.assets.filter((a) => {
    if (assetFilter === 'all') return true;
    if (assetFilter === 'confirm_on_site') return a.status === 'confirm_on_site';
    return a.category === assetFilter;
  });

  const displayedLogs = state.logs.filter((l) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'photos') return !!(l.beforePhotoUrl || l.afterPhotoUrl || l.status === 'photo_sent');
    return l.serviceType === logFilter;
  });

  return (
    <div className="min-h-screen flex bg-[#f4f6f3] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0e2620] text-white border-r border-emerald-950/60">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300 font-extrabold text-sm">
              WW
            </div>
            <div className="min-w-0">
              <div className="text-sm font-extrabold tracking-tight truncate">
                Westwind Grounds OS
              </div>
              <div className="text-[11px] text-emerald-200/70 truncate">
                Elgin, TX 78621 · US-290
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-white/8 border border-white/10 px-3 py-2 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-200/80">
              Active View
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                role === 'board'
                  ? 'bg-emerald-400/20 text-emerald-200'
                  : role === 'provider'
                    ? 'bg-sky-400/20 text-sky-200'
                    : 'bg-white/15 text-white'
              }`}
            >
              {role === 'board' ? 'Board Portal' : role === 'provider' ? 'Field Crew' : 'Admin Ops'}
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 text-white border border-emerald-400/30'
                    : 'text-emerald-100/70 hover:bg-white/8 hover:text-white border border-transparent'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.id === 'feedback' && openFeedbackCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-slate-950 font-mono-num">
                    {openFeedbackCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-[11px]">
          <div className="rounded-xl bg-white/6 p-3 border border-white/10">
            <div className="text-emerald-300 font-bold">Westwind Operations</div>
            <div className="text-emerald-100/80 mt-0.5 font-mono-num">
              42 visits/yr · 8 yd³ mulch
            </div>
            <div className="text-emerald-100/60 mt-1">12 trees · Photos on request</div>
          </div>
          <a
            href={googleEarthUrl(MAP_CENTER[0], MAP_CENTER[1], 480)}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition"
          >
            Open Google Earth 3D <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-3.5 sm:px-6 py-2.5 sm:py-3 safe-pt">
          <div className="max-w-7xl mx-auto space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="lg:hidden w-8 h-8 rounded-xl bg-[#0e2620] text-emerald-300 font-extrabold text-xs flex items-center justify-center shrink-0">
                  WW
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm sm:text-lg font-extrabold text-slate-900 tracking-tight truncate">
                      {navItems.find((n) => n.id === activeTab)?.label}
                    </h1>
                    {role === 'board' && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        <Eye className="w-3 h-3" /> HOA Portal
                      </span>
                    )}
                    {role === 'provider' && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                        <Wrench className="w-3 h-3" /> Crew Mode
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                    {CONTRACT_PROFILE.communityName} · {CONTRACT_PROFILE.cityStateZip}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {role === 'admin' && (
                  <>
                    <div className="hidden sm:flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-semibold">
                      {(
                        [
                          ['admin', 'Admin'],
                          ['provider', 'Crew'],
                          ['board', 'HOA Link'],
                        ] as const
                      ).map(([r, label]) => (
                        <button
                          key={r}
                          onClick={() => switchRole(r)}
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                            role === r
                              ? 'bg-white text-slate-900 shadow-xs font-bold'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setShareOpen(true)}
                      className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition cursor-pointer"
                      aria-label="Share links"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Share</span>
                    </button>
                  </>
                )}

                {role === 'board' ? (
                  <button
                    onClick={() => setActiveTab('feedback')}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold bg-[#0e2620] text-white hover:bg-[#184036] transition cursor-pointer"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Submit Feedback</span>
                    <span className="sm:hidden">Feedback</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setLogModal({ open: true, asset: null })}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold bg-[#0e2620] text-white hover:bg-[#184036] transition cursor-pointer"
                  >
                    <ClipboardPlus className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Log Service</span>
                    <span className="sm:hidden">Log</span>
                  </button>
                )}
              </div>
            </div>

            {/* Mobile-only Role Switch Pill Bar (Admin view only) */}
            {role === 'admin' && (
              <div className="sm:hidden grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                {(
                  [
                    ['admin', 'Admin'],
                    ['provider', 'Crew Log'],
                    ['board', 'HOA'],
                  ] as const
                ).map(([r, label]) => (
                  <button
                    key={r}
                    onClick={() => switchRole(r)}
                    className={`py-1.5 rounded-lg transition cursor-pointer ${
                      role === r
                        ? 'bg-[#0e2620] text-white shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto space-y-5">
          {activeTab === 'overview' && (
            <>
              {/* Dedicated Portal Links Strip (Admin only) */}
              {role === 'admin' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-white rounded-2xl border border-sky-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                      <Wrench className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Service Provider Link
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Crew check-in to log visits, mulch, trees, GPS & before/after photos.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => switchRole('provider')}
                      className="flex-1 py-1.5 rounded-xl text-[11px] font-bold bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      Open Crew View
                    </button>
                    <button
                      onClick={() => copyPortalLink('provider')}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedRoleLink === 'provider' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-emerald-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                      <MessageSquarePlus className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        HOA Feedback & Tracking Link
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        For SpectrumAM & HOA to track service progress and send feedback.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        switchRole('board');
                        setActiveTab('feedback');
                      }}
                      className="flex-1 py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Open HOA Portal
                    </button>
                    <button
                      onClick={() => copyPortalLink('board')}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedRoleLink === 'board' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        Admin Tracker Link
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Track all 42 visits, crew photo logs, GPS pins & HOA feedback status.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => switchRole('admin')}
                      className="flex-1 py-1.5 rounded-xl text-[11px] font-bold bg-[#0e2620] text-white hover:bg-[#173d33] cursor-pointer"
                    >
                      Open Admin View
                    </button>
                    <button
                      onClick={() => copyPortalLink('admin')}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedRoleLink === 'admin' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                </div>
              </div>
              )}

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Proposal Pricing
                  </div>
                  <div className="text-xl font-extrabold font-mono-num text-slate-900 mt-1">
                    $26,225/yr
                  </div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-1 font-mono-num">
                    $2,185.42/mo · Firm Dec 25
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Mowing Visits
                  </div>
                  <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
                    {totalCompletedVisits}{' '}
                    <span className="text-sm font-bold text-slate-400">/ 42</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    35 Mar–Oct · 7 Nov–Feb
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Annual Materials
                  </div>
                  <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
                    8 <span className="text-sm font-bold text-slate-500">yd³</span> · 12{' '}
                    <span className="text-sm font-bold text-slate-500">trees</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Mulch installed & entrance trees pruned
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Entrance GPS Pins
                  </div>
                  <div className="text-2xl font-extrabold font-mono-num text-emerald-700 mt-1">
                    {state.assets.length}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {openFeedbackCount} open HOA feedback item(s)
                  </div>
                </div>
              </div>

              {/* Map + Recent Logs */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Westwind Community Satellite GIS & Google Earth Map
                      </h2>
                      <p className="text-xs text-slate-500">
                        Western Sky Blvd off US-290 · Meeting point: Westwind Park · Highlighted
                        service areas
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('map')}
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Full-screen map →
                    </button>
                  </div>
                  <InteractiveMapView
                    assets={state.assets}
                    role={role}
                    compact
                    focusCoords={mapFocus}
                    onSelectAsset={(a) => setSelectedAsset(a)}
                    onLogService={(a) => setLogModal({ open: true, asset: a })}
                    onDropNewPin={(lat, lng) => setDropPin({ open: true, lat, lng })}
                  />
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-extrabold text-slate-900">Recent Activity Logs</h2>
                    <button
                      onClick={() => setActiveTab('logs')}
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      All ({state.logs.length})
                    </button>
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {state.logs.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                        No service logs recorded yet. Logs and before/after photos appear here once service begins.
                      </div>
                    ) : state.logs.slice(0, 5).map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 hover:border-slate-200 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num text-[11px] font-bold text-slate-800">
                            {log.assetCode}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              log.status === 'issue_flagged'
                                ? 'bg-red-100 text-red-700'
                                : log.status === 'pending_review'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {log.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-slate-900 mt-1">
                          {log.assetName}
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                          {log.notes}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                          <span>{log.technician}</span>
                          <span>{formatTimeAgo(log.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contacts & Scope Strip */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold">Primary:</span>{' '}
                    <span className="font-bold text-slate-800">Krystal Fernandez (SpectrumAM)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold">Phone:</span>{' '}
                    <span className="font-mono-num font-bold text-slate-800">512-834-3900</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold">Meeting Point:</span>{' '}
                    <span className="font-bold text-slate-800">Westwind Park</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold">Optional Add-Ons:</span>{' '}
                    <span className="font-semibold text-amber-700">
                      Fert, Weed Control, Irrigation
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('scope')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                >
                  Open Scope & Checklist
                </button>
              </div>
            </>
          )}

          {activeTab === 'map' && (
            <InteractiveMapView
              assets={state.assets}
              role={role}
              focusCoords={mapFocus}
              onSelectAsset={(a) => setSelectedAsset(a)}
              onLogService={(a) => setLogModal({ open: true, asset: a })}
              onDropNewPin={(lat, lng) => setDropPin({ open: true, lat, lng })}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              schedule={state.schedule}
              role={role}
              onAdjustCompleted={handleAdjustCompleted}
            />
          )}

          {activeTab === 'scope' && <ScopeView />}

          {activeTab === 'feedback' && (
            <HoaFeedbackView
              assets={state.assets}
              feedback={state.feedback}
              role={role}
              onSubmitFeedback={handleSubmitFeedback}
              onUpdateStatus={handleUpdateFeedbackStatus}
            />
          )}

          {activeTab === 'assets' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Entrance GPS Pins ({displayedAssets.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Westwind Park meeting point, highlighted turf areas, monuments, beds & 12 trees
                  </p>
                </div>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5">
                  {[
                    ['all', 'All'],
                    ['entrance_turf', 'Turf'],
                    ['monument', 'Monuments'],
                    ['bed', 'Beds'],
                    ['tree_group', '12 Trees'],
                    ['confirm_on_site', 'Site Check'],
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => setAssetFilter(k)}
                      className={`shrink-0 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        assetFilter === k
                          ? 'bg-[#0e2620] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden divide-y divide-slate-100">
                {displayedAssets.map((a) => (
                  <div key={a.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                          {a.code}
                        </span>
                        <div className="text-sm font-extrabold text-slate-900 mt-1">{a.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {a.zone}
                          {a.quantityLabel ? ` · ${a.quantityLabel}` : ''}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          a.status === 'confirm_on_site'
                            ? 'bg-amber-100 text-amber-800'
                            : a.status === 'issue'
                              ? 'bg-red-100 text-red-700'
                              : a.status === 'completed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {a.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{a.notes}</p>
                    <div className="font-mono-num text-[10px] text-slate-400">
                      {a.lat.toFixed(5)}, {a.lng.toFixed(5)}
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        onClick={() => handleJumpToMap(a.lat, a.lng)}
                        className="py-2 rounded-xl bg-slate-100 text-slate-800 font-bold text-[11px] cursor-pointer"
                      >
                        Map
                      </button>
                      <a
                        href={googleEarthUrl(a.lat, a.lng)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-center py-2 rounded-xl bg-[#0e2620] text-white font-bold text-[11px]"
                      >
                        Earth 3D
                      </a>
                      {role !== 'board' ? (
                        <button
                          onClick={() => setLogModal({ open: true, asset: a })}
                          className="py-2 rounded-xl bg-emerald-600 text-white font-bold text-[11px] cursor-pointer"
                        >
                          Log
                        </button>
                      ) : (
                        <button
                          onClick={() => setActiveTab('feedback')}
                          className="py-2 rounded-xl bg-emerald-600 text-white font-bold text-[11px] cursor-pointer"
                        >
                          Feedback
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-4 font-bold">Code</th>
                      <th className="py-2.5 px-4 font-bold">Asset / Location</th>
                      <th className="py-2.5 px-4 font-bold">Zone</th>
                      <th className="py-2.5 px-4 font-bold">Status</th>
                      <th className="py-2.5 px-4 font-bold">Coordinates</th>
                      <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedAssets.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono-num font-bold text-slate-800 whitespace-nowrap">
                          {a.code}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{a.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {a.quantityLabel ? `${a.quantityLabel} · ` : ''}
                            {a.notes}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{a.zone}</td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              a.status === 'confirm_on_site'
                                ? 'bg-amber-100 text-amber-800'
                                : a.status === 'issue'
                                  ? 'bg-red-100 text-red-700'
                                  : a.status === 'completed'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-sky-100 text-sky-800'
                            }`}
                          >
                            {a.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono-num text-[11px] text-slate-600 whitespace-nowrap">
                          {a.lat.toFixed(5)}, {a.lng.toFixed(5)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                          <button
                            onClick={() => handleJumpToMap(a.lat, a.lng)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] cursor-pointer"
                          >
                            Map
                          </button>
                          <a
                            href={googleEarthUrl(a.lat, a.lng)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block px-2.5 py-1 rounded-lg bg-[#0e2620] hover:bg-[#184036] text-white font-bold text-[11px]"
                          >
                            Earth 3D
                          </a>
                          {role !== 'board' && (
                            <button
                              onClick={() => setLogModal({ open: true, asset: a })}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              Log
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    Service & Before/After Photo Logs ({displayedLogs.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Photos provided on request · GPS distance stamped from entrance pin
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-0.5">
                  <div className="flex gap-1 shrink-0">
                    {[
                      ['all', 'All'],
                      ['photos', 'Photos'],
                      ['mow_edge_trim_blow', 'Mow'],
                      ['mulch_install', 'Mulch'],
                      ['tree_pruning', 'Trees'],
                    ].map(([k, label]) => (
                      <button
                        key={k}
                        onClick={() => setLogFilter(k)}
                        className={`shrink-0 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                          logFilter === k
                            ? 'bg-[#0e2620] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleExportCsv}
                    className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Download className="w-3 h-3" /> CSV
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {displayedLogs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No service logs or photos recorded yet. Completed visits and before/after photos appear here once service begins.
                  </div>
                ) : displayedLogs.map((log) => (
                  <div key={log.id} className="p-4 hover:bg-slate-50/60 transition space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                          {log.assetCode}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900">
                          {log.assetName}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase">
                          {log.serviceType.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                          log.status === 'issue_flagged'
                            ? 'bg-red-100 text-red-700'
                            : log.status === 'pending_review'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {log.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{log.notes}</p>

                    {(log.beforePhotoUrl || log.afterPhotoUrl) && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        {log.beforePhotoUrl && (
                          <div className="rounded-xl overflow-hidden border border-slate-200">
                            <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 inline-flex items-center gap-1 w-full">
                              <Camera className="w-3 h-3" /> Before
                            </div>
                            <img
                              src={log.beforePhotoUrl}
                              alt="Before service"
                              className="w-full h-24 object-cover"
                            />
                          </div>
                        )}
                        {log.afterPhotoUrl && (
                          <div className="rounded-xl overflow-hidden border border-slate-200">
                            <div className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 inline-flex items-center gap-1 w-full">
                              <Camera className="w-3 h-3" /> After
                            </div>
                            <img
                              src={log.afterPhotoUrl}
                              alt="After service"
                              className="w-full h-24 object-cover"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                      <span>
                        {log.crewName} · <strong className="text-slate-700">{log.technician}</strong>
                      </span>
                      <span className="font-mono-num">{formatShortDate(log.timestamp)}</span>
                      <span className="font-mono-num">
                        <MapPin className="w-3 h-3 inline mr-0.5 text-emerald-600" />
                        {log.gpsLat.toFixed(5)}, {log.gpsLng.toFixed(5)}
                        {log.gpsDistanceFt !== undefined ? ` (${log.gpsDistanceFt} ft)` : ''}
                      </span>
                      {log.visitNumber && (
                        <span className="font-mono-num font-semibold text-emerald-700">
                          Visit #{log.visitNumber}/42
                        </span>
                      )}
                      {log.mulchCuYd && (
                        <span className="font-mono-num font-semibold text-emerald-700">
                          {log.mulchCuYd} cu yd mulch
                        </span>
                      )}
                      {log.treesPruned && (
                        <span className="font-mono-num font-semibold text-emerald-700">
                          {log.treesPruned} tree(s) pruned
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'contract' && <ContractContactsView />}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 px-1 pt-1.5 safe-pb flex items-center justify-around z-30">
          {(
            [
              ['overview', 'Home', <LayoutDashboard className="w-5 h-5" />],
              ['map', 'Map', <MapIcon className="w-5 h-5" />],
              ['feedback', 'Feedback', <MessageSquarePlus className="w-5 h-5" />],
              ['logs', 'Logs', <Activity className="w-5 h-5" />],
            ] as [NavTab, string, React.ReactNode][]
          ).map(([id, label, icon]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => {
                  setActiveTab(id);
                  setMobileMoreOpen(false);
                }}
                className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer min-w-[60px] ${
                  active ? 'text-emerald-700 bg-emerald-50' : 'text-slate-500'
                }`}
              >
                {icon}
                <span>{label}</span>
                {id === 'feedback' && openFeedbackCount > 0 && (
                  <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-emerald-500" />
                )}
              </button>
            );
          })}
          <button
            onClick={() => setMobileMoreOpen((v) => !v)}
            className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-bold cursor-pointer min-w-[60px] ${
              mobileMoreOpen || ['schedule', 'scope', 'assets', 'contract'].includes(activeTab)
                ? 'text-emerald-700 bg-emerald-50'
                : 'text-slate-500'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </nav>

        {/* Mobile "More" Drawer Sheet */}
        {mobileMoreOpen && (
          <div
            className="no-print lg:hidden fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs flex items-end"
            onClick={() => setMobileMoreOpen(false)}
          >
            <div
              className="w-full bg-white rounded-t-3xl p-5 space-y-3 safe-pb shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-1" />
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">More Sections</h3>
                <button
                  onClick={() => setMobileMoreOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {navItems
                  .filter((n) => ['schedule', 'scope', 'assets', 'contract'].includes(n.id))
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMoreOpen(false);
                      }}
                      className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-left text-xs font-bold cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  ))}
              </div>
              <a
                href={googleEarthUrl(MAP_CENTER[0], MAP_CENTER[1], 480)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 rounded-2xl bg-[#0e2620] text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                Open Google Earth 3D <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Asset Detail Drawer */}
      {selectedAsset && (
        <div className="fixed inset-0 z-[950] bg-slate-950/50 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 p-5 space-y-3 safe-pb">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                  {selectedAsset.code}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  {selectedAsset.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedAsset.zone}
                  {selectedAsset.quantityLabel ? ` · ${selectedAsset.quantityLabel}` : ''}
                </p>
              </div>
              <button
                onClick={() => setSelectedAsset(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{selectedAsset.notes}</p>
            <div className="font-mono-num text-[11px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-600">
              GPS: {selectedAsset.lat.toFixed(6)}, {selectedAsset.lng.toFixed(6)}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={googleEarthUrl(selectedAsset.lat, selectedAsset.lng)}
                target="_blank"
                rel="noreferrer"
                className="text-center py-2 rounded-xl text-xs font-bold bg-[#0e2620] text-white hover:bg-[#173d33]"
              >
                Google Earth 3D
              </a>
              <a
                href={googleDirectionsUrl(selectedAsset.lat, selectedAsset.lng)}
                target="_blank"
                rel="noreferrer"
                className="text-center py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 hover:bg-slate-200"
              >
                Directions
              </a>
            </div>
            {role !== 'board' && (
              <button
                onClick={() => {
                  const target = selectedAsset;
                  setSelectedAsset(null);
                  setLogModal({ open: true, asset: target });
                }}
                className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
              >
                Log Service for This Pin
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      <ServiceLogModal
        open={logModal.open}
        assets={state.assets}
        initialAsset={logModal.asset}
        onClose={() => setLogModal({ open: false, asset: null })}
        onSave={handleSaveLog}
      />

      <ShareLinksModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        currentRole={role}
        onSwitchRole={switchRole}
        onExportCsv={handleExportCsv}
        onResetDemo={handleResetDemo}
      />

      <AddPinModal
        open={dropPin.open}
        lat={dropPin.lat}
        lng={dropPin.lng}
        nextCode={`WW-PIN-${String(state.assets.length + 1).padStart(2, '0')}`}
        onClose={() => setDropPin((p) => ({ ...p, open: false }))}
        onSave={handleSaveNewPin}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-16 lg:bottom-5 right-5 z-[1100] bg-[#0e2620] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl border border-emerald-400/30">
          {toast}
        </div>
      )}
    </div>
  );
}
