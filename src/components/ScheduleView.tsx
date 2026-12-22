import React from 'react';
import {
  Calendar,
  CheckCircle2,
  Minus,
  Plus,
  Receipt,
  Scissors,
  Sprout,
} from 'lucide-react';
import type { MonthlyTemplateRow, RoleMode } from '../types';

interface ScheduleViewProps {
  schedule: MonthlyTemplateRow[];
  role: RoleMode;
  onAdjustCompleted: (monthId: string, delta: number) => void;
}

export function ScheduleView({ schedule, role, onAdjustCompleted }: ScheduleViewProps) {
  const totalPlanned = schedule.reduce((s, r) => s + r.plannedVisits, 0);
  const totalCompleted = schedule.reduce((s, r) => s + r.completedVisits, 0);
  const growingVisits = schedule
    .filter((r) => r.season === 'growing')
    .reduce((s, r) => s + r.plannedVisits, 0);
  const dormantVisits = schedule
    .filter((r) => r.season === 'dormant')
    .reduce((s, r) => s + r.plannedVisits, 0);

  const progressPct = totalPlanned > 0 ? Math.round((totalCompleted / totalPlanned) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Visits Completed
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
            {totalCompleted}{' '}
            <span className="text-sm font-bold text-slate-400">/ {totalPlanned}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Mar–Oct
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-emerald-700 mt-1">
            {growingVisits} <span className="text-sm font-bold text-slate-500">visits</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Weekly mowing schedule</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Nov–Feb
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-sky-700 mt-1">
            {dormantVisits} <span className="text-sm font-bold text-slate-500">visits</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Biweekly dormant schedule</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Annual Targets
          </div>
          <div className="text-2xl font-extrabold font-mono-num text-slate-900 mt-1">
            8 yd³ · 12 trees
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Mulch install & entrance pruning</div>
        </div>
      </div>

      {/* Annual Visual Cadence Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              Annual Visit Distribution (42 Visits/Yr)
            </h2>
            <p className="text-xs text-slate-500">
              Track completed mowing visits across growing and dormant seasons
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" /> Weekly Mar–Oct
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Biweekly Nov–Feb
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end h-36 pt-4">
          {schedule.map((row) => {
            const heightPct = (row.plannedVisits / 5) * 100;
            const isGrowing = row.season === 'growing';
            return (
              <div key={row.id} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="font-mono-num text-[11px] font-bold text-slate-700">
                  {row.plannedVisits}
                </span>
                <div className="w-full max-w-[38px] bg-slate-100 rounded-t-lg overflow-hidden flex items-end h-24">
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isGrowing ? 'bg-emerald-600' : 'bg-sky-500'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-600">{row.short}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Annual Milestones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Sprout className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">Mulch Refresh — 8 cu yd/yr</div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Supplied & installed across entrance beds. Target window flexible (template: March).
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Scissors className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              Tree Pruning — 12 trees/yr
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Entrance trees pruned annually for sightlines & monument visibility (template: Oct).
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              Before / After Photos
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              GPS-stamped before & after photos logged on request for SpectrumAM and the board.
            </p>
          </div>
        </div>
      </div>

      {/* Month-by-Month Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Monthly Visit Schedule
            </h2>
            <p className="text-xs text-slate-500">
              Track planned visits against completed GPS-verified logs
            </p>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
            42 Visits/Yr
          </span>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-slate-100">
          {schedule.map((row) => {
            const done = row.completedVisits >= row.plannedVisits;
            return (
              <div key={row.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">{row.month}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        row.season === 'growing'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-sky-50 text-sky-700 border border-sky-200'
                      }`}
                    >
                      {row.cadence}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {row.milestone || row.note} · Planned: <strong>{row.plannedVisits}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {role !== 'board' && (
                    <button
                      onClick={() => onAdjustCompleted(row.id, -1)}
                      disabled={row.completedVisits <= 0}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                      aria-label={`Decrement ${row.month} visits`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span
                    className={`font-mono-num text-sm font-extrabold w-8 text-center ${
                      done ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {row.completedVisits}
                  </span>
                  {role !== 'board' && (
                    <button
                      onClick={() => onAdjustCompleted(row.id, 1)}
                      disabled={row.completedVisits >= row.plannedVisits + 2}
                      className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 hover:bg-emerald-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                      aria-label={`Increment ${row.month} visits`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-4 font-bold">Month</th>
                <th className="py-2.5 px-4 font-bold">Cadence Template</th>
                <th className="py-2.5 px-4 font-bold text-center">Planned</th>
                <th className="py-2.5 px-4 font-bold text-center">Completed</th>
                <th className="py-2.5 px-4 font-bold">Milestone / Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schedule.map((row) => {
                const done = row.completedVisits >= row.plannedVisits;
                return (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {row.month}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          row.season === 'growing'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}
                      >
                        {row.cadence}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono-num font-bold text-slate-700">
                      {row.plannedVisits}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {role !== 'board' && (
                          <button
                            onClick={() => onAdjustCompleted(row.id, -1)}
                            disabled={row.completedVisits <= 0}
                            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            aria-label={`Decrement ${row.month} visits`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        )}
                        <span
                          className={`font-mono-num font-bold w-8 text-center inline-flex items-center justify-center gap-0.5 ${
                            done ? 'text-emerald-700' : 'text-slate-900'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3" />}
                          {row.completedVisits}
                        </span>
                        {role !== 'board' && (
                          <button
                            onClick={() => onAdjustCompleted(row.id, 1)}
                            disabled={row.completedVisits >= row.plannedVisits + 2}
                            className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                            aria-label={`Increment ${row.month} visits`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {row.milestone ? (
                        <span className="font-semibold text-slate-800">{row.milestone}</span>
                      ) : (
                        <span className="text-slate-400">{row.note}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
