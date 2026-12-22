import React, { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Mail,
  Phone,
  Printer,
  UserCheck,
} from 'lucide-react';
import { CONTACTS, CONTRACT_PROFILE } from '../data/seedData';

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
            <div className="text-[10px] uppercase font-bold text-slate-400">Proposal Pricing</div>
            <div className="text-lg font-extrabold font-mono-num text-slate-900 mt-0.5">$26,225/yr</div>
            <div className="text-[11px] text-emerald-700 font-semibold">$2,185.42/mo · No tax/fees</div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
            <div className="text-[10px] uppercase font-bold text-slate-400">Firm Through</div>
            <div className="font-bold text-slate-900 mt-1">Dec 25, 2026</div>
            <div className="text-[11px] text-slate-500">Sent Dec 17, 2026</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-xs">
          <div className="rounded-xl border border-slate-200/70 p-3.5 space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Service Area</span>
              <span className="font-bold text-slate-900 text-right">Highlighted common, cul-de-sac, corridor &amp; park-green areas</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Excluded</span>
              <span className="font-bold text-slate-700">Private residential yards excluded</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Bed Maintenance</span>
              <span className="font-bold text-slate-900">Biweekly</span>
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
              <span className="text-slate-500">Service Provider</span>
              <span className="font-bold text-slate-900">{CONTRACT_PROFILE.providerName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Dallas Phone</span>
              <a
                href="tel:9726705143"
                className="font-mono-num font-bold text-emerald-700 hover:underline"
              >
                972-670-5143
              </a>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">TDA / Irrigator</span>
              <span className="font-semibold text-slate-800 text-right">On file (available on request)</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Trees & Mulch</span>
              <span className="font-bold text-slate-900">12 trees · 8 cu yd/yr</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Visit Frequency</span>
              <span className="font-bold text-slate-900">42 visits/yr</span>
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
    </div>
  );
}
