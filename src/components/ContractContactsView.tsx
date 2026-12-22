import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  Copy,
  Mail,
  Phone,
  Printer,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { CONTACTS, CONTRACT_PROFILE, PACK_GAPS } from '../data/seedData';

export function ContractContactsView() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Proposal Status & Terms */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 mb-2">
              {CONTRACT_PROFILE.approvalStatus}
            </div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-700" />
              {CONTRACT_PROFILE.communityName} — Property & Proposal Pack
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {CONTRACT_PROFILE.streetCorridor}, {CONTRACT_PROFILE.cityStateZip} ·{' '}
              {CONTRACT_PROFILE.highwayAccess}
            </p>
          </div>
          <button
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Summary
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400">Visit Frequency</div>
            <div className="text-lg font-extrabold font-mono-num text-slate-900 mt-0.5">
              42 visits/yr
            </div>
            <div className="text-[11px] text-slate-500">Mow, edge, trim, blow</div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400">Annual Materials</div>
            <div className="text-lg font-extrabold font-mono-num text-slate-900 mt-0.5">
              8 yd³ · 12 trees
            </div>
            <div className="text-[11px] text-slate-500">Mulch & entrance tree pruning</div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400">Proposal Dates</div>
            <div className="font-bold text-slate-900 mt-1">
              Sent {CONTRACT_PROFILE.proposalSentDate}
            </div>
            <div className="text-[11px] text-amber-700 font-semibold">
              Firm through {CONTRACT_PROFILE.proposalFirmThrough}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400">Start Date & Term</div>
            <div className="font-bold text-red-700 mt-1">Not stated yet</div>
            <div className="text-[11px] text-slate-500">Confirm on board approval</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-xs">
          <div className="rounded-xl border border-slate-200/70 p-3.5 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Scope Boundary</span>
              <span className="font-bold text-slate-900">{CONTRACT_PROFILE.scopeBoundary}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Management</span>
              <span className="font-bold text-slate-900">{CONTRACT_PROFILE.managementCompany}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Meeting Point</span>
              <span className="font-bold text-slate-900">{CONTRACT_PROFILE.meetingPoint}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/70 p-3.5 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Estimated Turf</span>
              <span className="font-bold text-amber-700">~1 ac (confirm on site)</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Trees & Mulch</span>
              <span className="font-bold text-slate-900">12 trees · 8 cu yd/yr</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Visit Frequency</span>
              <span className="font-bold text-slate-900">42 visits/yr (no weekday agreed)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Contacts Directory */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-600" />
            Project Contacts
          </h3>
          <span className="text-[11px] text-slate-500">SpectrumAM & Community Contacts</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CONTACTS.map((c) => (
            <div
              key={c.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between ${
                c.isPrimary
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">{c.name}</div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      {c.organization} · {c.role}
                    </div>
                  </div>
                  {c.isPrimary && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white uppercase">
                      Primary
                    </span>
                  )}
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2 bg-white border border-slate-200/80 rounded-xl px-2.5 py-1.5">
                    <a
                      href={`mailto:${c.email}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline truncate"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{c.email}</span>
                    </a>
                    <button
                      onClick={() => copyText(`${c.id}-email`, c.email)}
                      className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                      title="Copy email"
                    >
                      {copiedKey === `${c.id}-email` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {c.phone && (
                    <div className="flex items-center justify-between gap-2 bg-white border border-slate-200/80 rounded-xl px-2.5 py-1.5">
                      <a
                        href={`tel:${c.phone.replace(/[^0-9]/g, '')}`}
                        className="inline-flex items-center gap-1.5 font-mono-num font-semibold text-slate-800 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                        {c.phone}
                      </a>
                      <button
                        onClick={() => copyText(`${c.id}-phone`, c.phone!)}
                        className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
                        title="Copy phone"
                      >
                        {copiedKey === `${c.id}-phone` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {c.note && (
                <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">{c.note}</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pack Gaps & Open Items */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Gaps Labeled in the Proposal Pack ({PACK_GAPS.length})
          </h3>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <ShieldCheck className="w-3.5 h-3.5" /> Public scope & operations view (no financial figures)
          </span>
        </div>

        <div className="space-y-3">
          {PACK_GAPS.map((gap) => (
            <div
              key={gap.id}
              className={`rounded-xl border p-4 ${
                gap.status === 'open'
                  ? 'bg-red-50/60 border-red-200'
                  : 'bg-amber-50/60 border-amber-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">{gap.title}</span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    gap.status === 'open'
                      ? 'bg-red-100 text-red-800'
                      : gap.status === 'assumption_applied'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {gap.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-700 mt-1">{gap.summary}</p>
              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{gap.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
