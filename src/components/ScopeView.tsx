import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  PlusCircle,
  Square,
  CheckSquare,
} from 'lucide-react';
import { CONTRACT_PROFILE, EXCLUDED_ADDONS, INCLUDED_SCOPE } from '../data/seedData';

const WALKTHROUGH_ITEMS = [
  'Meet at Westwind Park meeting point with SpectrumAM / board contact',
  'Walk & confirm highlighted service areas across Westwind Community',
  'Tag/count all 12 entrance trees included in annual pruning scope',
  'Verify monument beds & median flare boundaries for 8 cu yd mulch/yr',
  'Agree on preferred visit weekday and seasonal cadence (42 visits/yr)',
  'Confirm contract start date, term length, and photo request delivery email',
];

export function ScopeView() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) =>
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Service Overview Header */}
      <div className="bg-[#0e2620] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
            Service Scope
          </div>
          <h2 className="text-lg font-extrabold tracking-tight mt-0.5">
            Westwind Community — Western Sky Blvd, Elgin, TX 78621
          </h2>
          <p className="text-xs text-emerald-100/80 mt-1">
            Highlighted common areas, internal cul-de-sacs, entrance corridors &amp; park-green areas ·{' '}
            <strong>Private residential yards excluded</strong> · Managed by {CONTRACT_PROFILE.managementCompany}
          </p>
        </div>
        <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-2.5 text-right">
          <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-200">
            Proposal Pricing
          </div>
          <div className="text-xl font-extrabold font-mono-num">$26,225/yr</div>
          <div className="text-[11px] text-emerald-100/80 font-mono-num">
            $2,185.42/mo · Firm thru Dec 25, 2026
          </div>
        </div>
      </div>

      {/* Included Scope Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Included in Base Proposal
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            5 Core Deliverables
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {INCLUDED_SCOPE.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{item.title}</span>
                  <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 whitespace-nowrap">
                    {item.metric}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-emerald-700 mt-0.5">
                  {item.subtitle}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed mt-2">{item.detail}</p>
              </div>
              {item.id === 'inc-photos' && (
                <div className="mt-3 pt-2 border-t border-slate-200/70 inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <Camera className="w-3 h-3" /> Attach before/after photos in Service Logs
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Excluded / Available Add-Ons */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-slate-500" />
            Available Add-Ons — Optional Services
          </h3>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            Outside Base Scope
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {EXCLUDED_ADDONS.map((addon) => (
            <div
              key={addon.id}
              className="rounded-xl border border-dashed border-slate-300 bg-white p-4"
            >
              <div className="text-xs font-extrabold text-slate-900">{addon.title}</div>
              <div className="text-[10px] font-bold uppercase tracking-wide text-amber-700 mt-1">
                {addon.status}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed mt-1.5">{addon.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Walkthrough Checklist */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              Pre-Start Walkthrough Checklist
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-emerald-600" /> Meeting point: Westwind Park
            </p>
          </div>
          <span className="font-mono-num text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            {doneCount} / {WALKTHROUGH_ITEMS.length} checked
          </span>
        </div>

        <div className="space-y-2">
          {WALKTHROUGH_ITEMS.map((text, idx) => {
            const isChecked = !!checked[idx];
            return (
              <button
                key={text}
                onClick={() => toggle(idx)}
                className={`w-full text-left flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-xs transition cursor-pointer ${
                  isChecked
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-slate-50/70 border-slate-200/80 text-slate-800 hover:bg-slate-100/70'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span className={isChecked ? 'line-through text-emerald-800/70 font-medium' : 'font-semibold'}>
                  {text}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
