import React, { useState } from 'react';
import { Camera, ClipboardPlus, MapPin, X } from 'lucide-react';
import type { GeoAsset, ServiceLog, ServiceType } from '../types';
import { haversineDistanceFeet } from '../utils/geo';

interface ServiceLogModalProps {
  open: boolean;
  assets: GeoAsset[];
  initialAsset: GeoAsset | null;
  onClose: () => void;
  onSave: (payload: Omit<ServiceLog, 'id' | 'timestamp'>) => void;
}

const SERVICE_OPTIONS: { value: ServiceType; label: string }[] = [
  { value: 'mow_edge_trim_blow', label: 'Mow / Edge / Trim / Blow' },
  { value: 'bed_maintenance', label: 'Entrance Bed Maintenance' },
  { value: 'mulch_install', label: 'Mulch Install (8 cu yd/yr)' },
  { value: 'tree_pruning', label: 'Tree Pruning (12 trees/yr)' },
  { value: 'photo_request', label: 'Before / After Photo Delivery' },
  { value: 'site_acreage_check', label: 'On-Site Acreage / Walkthrough Check' },
  { value: 'add_on_quote', label: 'Add-On Observation (Fert / Weed / Irr)' },
];

export function ServiceLogModal({
  open,
  assets,
  initialAsset,
  onClose,
  onSave,
}: ServiceLogModalProps) {
  const defaultAsset = initialAsset ?? assets[0];
  const [assetId, setAssetId] = useState(defaultAsset?.id ?? '');
  const [serviceType, setServiceType] = useState<ServiceType>('mow_edge_trim_blow');
  const [status, setStatus] = useState<ServiceLog['status']>('completed');
  const [crewName, setCrewName] = useState('Westwind Crew');
  const [technician, setTechnician] = useState('Field Lead');
  const [visitNumber, setVisitNumber] = useState('');
  const [mulchCuYd, setMulchCuYd] = useState('');
  const [treesPruned, setTreesPruned] = useState('');
  const [notes, setNotes] = useState('');
  const [beforePhotoUrl, setBeforePhotoUrl] = useState<string | undefined>();
  const [afterPhotoUrl, setAfterPhotoUrl] = useState<string | undefined>();
  const [gps, setGps] = useState<{ lat: number; lng: number; distFt?: number } | null>(null);
  const [locating, setLocating] = useState(false);

  if (!open) return null;

  const activeAsset = assets.find((a) => a.id === assetId) ?? defaultAsset;

  const handleCaptureGps = () => {
    if (!navigator.geolocation || !activeAsset) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineDistanceFeet(
          pos.coords.latitude,
          pos.coords.longitude,
          activeAsset.lat,
          activeAsset.lng
        );
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, distFt: dist });
        setLocating(false);
      },
      () => {
        setGps({ lat: activeAsset.lat, lng: activeAsset.lng, distFt: 0 });
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePhotoFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'before' | 'after'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (target === 'before') setBeforePhotoUrl(reader.result);
        else setAfterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAsset) return;
    onSave({
      assetId: activeAsset.id,
      assetCode: activeAsset.code,
      assetName: activeAsset.name,
      serviceType,
      crewName: crewName.trim() || 'Westwind Crew',
      technician: technician.trim() || 'Field Lead',
      status,
      visitNumber: visitNumber ? Number(visitNumber) : undefined,
      mulchCuYd: mulchCuYd ? Number(mulchCuYd) : undefined,
      treesPruned: treesPruned ? Number(treesPruned) : undefined,
      notes: notes.trim() || `Logged ${serviceType.replace(/_/g, ' ')} at ${activeAsset.name}.`,
      gpsLat: gps?.lat ?? activeAsset.lat,
      gpsLng: gps?.lng ?? activeAsset.lng,
      gpsDistanceFt: gps?.distFt,
      beforePhotoUrl,
      afterPhotoUrl,
    });
    setNotes('');
    setVisitNumber('');
    setMulchCuYd('');
    setTreesPruned('');
    setBeforePhotoUrl(undefined);
    setAfterPhotoUrl(undefined);
    setGps(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 safe-pb">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2">
            <ClipboardPlus className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Log Entrance Service</h3>
              <p className="text-[11px] text-slate-500">
                GPS-verified record with optional before/after photos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Entrance Asset / Pin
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Service Type
              </label>
              <select
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value as ServiceType)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                {SERVICE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceLog['status'])}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                <option value="completed">Completed</option>
                <option value="photo_sent">Before/After Photo Sent</option>
                <option value="pending_review">Pending Review</option>
                <option value="issue_flagged">Issue Flagged</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Crew Name
              </label>
              <input
                value={crewName}
                onChange={(e) => setCrewName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Technician
              </label>
              <input
                value={technician}
                onChange={(e) => setTechnician(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Visit # (of 42)
              </label>
              <input
                type="number"
                min={1}
                max={42}
                value={visitNumber}
                onChange={(e) => setVisitNumber(e.target.value)}
                placeholder="e.g. 1"
                className="w-full px-2.5 py-2 font-mono-num bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Mulch (cu yd)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={mulchCuYd}
                onChange={(e) => setMulchCuYd(e.target.value)}
                placeholder="of 8"
                className="w-full px-2.5 py-2 font-mono-num bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Trees Pruned
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={treesPruned}
                onChange={(e) => setTreesPruned(e.target.value)}
                placeholder="of 12"
                className="w-full px-2.5 py-2 font-mono-num bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Edge quality, bed cleanup notes, add-on observations, or acreage check details…"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          {/* Before / After Photos */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 cursor-pointer hover:border-emerald-400 transition">
              <Camera className="w-4 h-4 text-slate-500" />
              <span className="text-[11px] font-bold text-slate-700">
                {beforePhotoUrl ? 'Before Photo Ready' : 'Add Before Photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoFile(e, 'before')}
              />
            </label>
            <label className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 cursor-pointer hover:border-emerald-400 transition">
              <Camera className="w-4 h-4 text-emerald-600" />
              <span className="text-[11px] font-bold text-slate-700">
                {afterPhotoUrl ? 'After Photo Ready' : 'Add After Photo'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoFile(e, 'after')}
              />
            </label>
          </div>

          {/* GPS Check-in */}
          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
            <div className="text-[11px] text-slate-600 font-mono-num">
              <MapPin className="w-3.5 h-3.5 inline mr-1 text-emerald-600" />
              {gps
                ? `${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}${gps.distFt !== undefined ? ` (${gps.distFt} ft)` : ''}`
                : 'Defaults to selected asset pin'}
            </div>
            <button
              type="button"
              onClick={handleCaptureGps}
              className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-[11px] font-bold hover:bg-sky-700 cursor-pointer"
            >
              {locating ? 'Locating…' : 'Stamp GPS'}
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0e2620] text-white hover:bg-[#184036] cursor-pointer"
            >
              Save Service Log
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
