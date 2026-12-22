import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MessageSquarePlus,
  Send,
  Star,
} from 'lucide-react';
import type {
  FeedbackCategory,
  FeedbackStatus,
  GeoAsset,
  HoaFeedbackItem,
  RoleMode,
} from '../types';
import { formatShortDate } from '../utils/geo';

interface HoaFeedbackViewProps {
  assets: GeoAsset[];
  feedback: HoaFeedbackItem[];
  role: RoleMode;
  onSubmitFeedback: (item: Omit<HoaFeedbackItem, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  onUpdateStatus: (id: string, status: FeedbackStatus, adminNote?: string) => void;
}

const CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  quality_feedback: 'Service Quality Feedback',
  missed_spot: 'Missed Edge / Debris',
  bed_mulch_request: 'Entrance Bed / Mulch Request',
  tree_clearance: 'Tree Clearance / Pruning',
  photo_request: 'Before / After Photo Request',
  addon_inquiry: 'Optional Add-On Inquiry',
  general: 'General Note',
};

const STATUS_STYLE: Record<FeedbackStatus, string> = {
  new: 'bg-amber-100 text-amber-800 border-amber-200',
  in_review: 'bg-sky-100 text-sky-800 border-sky-200',
  scheduled: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export function HoaFeedbackView({
  assets,
  feedback,
  role,
  onSubmitFeedback,
  onUpdateStatus,
}: HoaFeedbackViewProps) {
  const [assetId, setAssetId] = useState(assets[0]?.id ?? '');
  const [category, setCategory] = useState<FeedbackCategory>('quality_feedback');
  const [rating, setRating] = useState<number>(0);
  const [submittedBy, setSubmittedBy] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [message, setMessage] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [filter, setFilter] = useState<'all' | FeedbackStatus>('all');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  const activeAsset = assets.find((a) => a.id === assetId) ?? assets[0];

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !activeAsset) return;
    onSubmitFeedback({
      assetId: activeAsset.id,
      assetCode: activeAsset.code,
      assetName: activeAsset.name,
      category,
      rating: rating > 0 ? rating : undefined,
      submittedBy: submittedBy.trim() || 'HOA / SpectrumAM Contact',
      submitterEmail: submitterEmail.trim() || undefined,
      message: message.trim(),
      photoDataUrl,
    });
    setMessage('');
    setPhotoDataUrl(undefined);
  };

  const displayed = feedback.filter((item) => filter === 'all' || item.status === filter);
  const openCount = feedback.filter((f) => f.status !== 'resolved').length;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-[#0e2620] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
            HOA & SpectrumAM Portal
          </div>
          <h2 className="text-lg font-extrabold tracking-tight mt-0.5">
            HOA Feedback, Requests & Status Tracker
          </h2>
          <p className="text-xs text-emerald-100/80 mt-1">
            Submit entrance feedback, photo requests, or optional add-on inquiries and track every
            update from submission to resolution.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-center">
            <div className="text-lg font-extrabold font-mono-num">{openCount}</div>
            <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">
              Open
            </div>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-center">
            <div className="text-lg font-extrabold font-mono-num">{feedback.length}</div>
            <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold">
              Total
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3.5 h-fit"
        >
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <MessageSquarePlus className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-extrabold text-slate-900">Submit Feedback or Request</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Entrance Area / Pin
              </label>
              <select
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Service Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        n <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-[11px] font-semibold text-slate-500 ml-1">
                  {rating > 0 ? `${rating}/5` : 'Optional'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Your Name
                </label>
                <input
                  value={submittedBy}
                  onChange={(e) => setSubmittedBy(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                  Email (optional)
                </label>
                <input
                  type="email"
                  value={submitterEmail}
                  onChange={(e) => setSubmitterEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Details / Feedback
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe what looks great, any edge or bed needing attention, or request before/after photos…"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-2.5 px-3 cursor-pointer hover:border-emerald-400 transition">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span className="text-[11px] font-bold text-slate-700">
                {photoDataUrl ? 'Photo Attached' : 'Attach Photo (optional)'}
              </span>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0e2620] hover:bg-[#173d33] text-white font-bold text-xs transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Submit Feedback
            </button>
          </div>
        </form>

        {/* Feedback Tracker Feed */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Feedback & Request Tracker ({displayed.length})
              </h3>
              <p className="text-xs text-slate-500">
                {role === 'admin'
                  ? 'Admin view — update statuses and add responses below'
                  : 'Live status log for HOA, SpectrumAM, and field crew'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              {(['all', 'new', 'in_review', 'scheduled', 'resolved'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    filter === st
                      ? 'bg-[#0e2620] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st === 'all' ? 'All' : st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {displayed.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No feedback items match this filter yet.
              </div>
            ) : (
              displayed.map((item) => (
                <div key={item.id} className="p-4 space-y-2.5 hover:bg-slate-50/50 transition">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                        {item.assetCode}
                      </span>
                      <span className="text-xs font-extrabold text-slate-900">
                        {CATEGORY_LABELS[item.category]}
                      </span>
                      {item.rating && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          {item.rating}/5
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                        STATUS_STYLE[item.status]
                      }`}
                    >
                      {item.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{item.message}</p>

                  {item.photoDataUrl && (
                    <img
                      src={item.photoDataUrl}
                      alt="Feedback attachment"
                      className="w-44 h-28 object-cover rounded-xl border border-slate-200"
                    />
                  )}

                  {item.adminNote && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] text-emerald-900 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Admin Update:</span> {item.adminNote}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      From <strong className="text-slate-700">{item.submittedBy}</strong>
                      {item.submitterEmail ? ` · ${item.submitterEmail}` : ''}
                    </span>
                    <span className="font-mono-num">{formatShortDate(item.createdAt)}</span>
                  </div>

                  {role === 'admin' && (
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      <input
                        value={adminNotes[item.id] ?? ''}
                        onChange={(e) =>
                          setAdminNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Add admin response note…"
                        className="flex-1 min-w-[180px] px-2.5 py-1.5 text-[11px] bg-slate-50 border border-slate-200 rounded-lg"
                      />
                      {(['in_review', 'scheduled', 'resolved'] as FeedbackStatus[]).map((st) => (
                        <button
                          key={st}
                          onClick={() => {
                            onUpdateStatus(item.id, st, adminNotes[item.id]?.trim() || item.adminNote);
                            setAdminNotes((prev) => ({ ...prev, [item.id]: '' }));
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition ${
                            st === 'resolved'
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {st.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
