import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  RotateCcw,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import type { RoleMode } from '../types';

interface ShareLinksModalProps {
  open: boolean;
  onClose: () => void;
  currentRole: RoleMode;
  onSwitchRole: (role: RoleMode) => void;
  onExportCsv: () => void;
  onResetDemo: () => void;
}

export function ShareLinksModal({
  open,
  onClose,
  currentRole,
  onSwitchRole,
  onExportCsv,
  onResetDemo,
}: ShareLinksModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const origin = window.location.origin;
  const links: {
    id: RoleMode;
    title: string;
    desc: string;
    url: string;
    badge: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'provider',
      title: 'Service Provider — Field Logging Link',
      desc: 'Send to your crew to check in with GPS, log mowing visits, mulch yards, pruned trees, and upload before/after photos.',
      url: `${origin}/?mode=provider&token=WW-CREW-01`,
      badge: 'Log Details',
      icon: <Wrench className="w-4 h-4 text-sky-700" />,
    },
    {
      id: 'board',
      title: 'HOA / SpectrumAM — Feedback & Tracking Link',
      desc: 'Send to Krystal Fernandez, Diana Johnson, and Michael Thomas to track progress, view photos, and submit feedback or requests.',
      url: `${origin}/?mode=board&token=WW-BOARD-2027`,
      badge: 'Feedback + Track',
      icon: <Eye className="w-4 h-4 text-emerald-700" />,
    },
    {
      id: 'admin',
      title: 'Admin — Full Operations Tracker Link',
      desc: 'For your team to monitor 42-visit progress, review crew logs & photos, manage GPS pins, and respond to HOA feedback.',
      url: `${origin}/?mode=admin`,
      badge: 'Admin Track',
      icon: <ShieldCheck className="w-4 h-4 text-slate-800" />,
    },
  ];

  const copyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 safe-pb">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Share Westwind Grounds OS Links
            </h3>
            <p className="text-xs text-slate-500">
              Role-scoped portals for SpectrumAM / Board, Field Crew, and Operations
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {links.map((item) => {
            const active = currentRole === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 transition ${
                  active ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-900">{item.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                      <div className="mt-2 font-mono-num text-[10px] text-slate-600 bg-white border border-slate-200 rounded-lg px-2 py-1 break-all">
                        {item.url}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-2.5">
                  <button
                    onClick={() => {
                      onSwitchRole(item.id);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-200 text-slate-800 hover:bg-slate-300 cursor-pointer"
                  >
                    Switch View
                  </button>
                  <button
                    onClick={() => copyLink(item.id, item.url)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0e2620] text-white hover:bg-[#173d33] cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3 h-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Link
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV Logs
            </button>
            <button
              onClick={() => {
                onResetDemo();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Baseline Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
