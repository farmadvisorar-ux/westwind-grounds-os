import React, { useState } from 'react';
import { MapPin, Plus, X } from 'lucide-react';
import type { AssetCategory, AssetStatus, GeoAsset } from '../types';

interface AddPinModalProps {
  open: boolean;
  lat: number;
  lng: number;
  nextCode: string;
  onClose: () => void;
  onSave: (asset: GeoAsset) => void;
}

export function AddPinModal({
  open,
  lat,
  lng,
  nextCode,
  onClose,
  onSave,
}: AddPinModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AssetCategory>('monument');
  const [zone, setZone] = useState<GeoAsset['zone']>('US-290 / Western Sky Entry');
  const [status, setStatus] = useState<AssetStatus>('confirm_on_site');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [notes, setNotes] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: `ww-custom-${Date.now()}`,
      code: nextCode,
      name: name.trim(),
      category,
      zone,
      lat,
      lng,
      status,
      quantityLabel: quantityLabel.trim() || undefined,
      notes: notes.trim() || 'Added via satellite GPS map pin drop.',
      verified: status !== 'confirm_on_site',
      lastServiced: new Date().toISOString().slice(0, 10),
    });
    setName('');
    setQuantityLabel('');
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-white w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 safe-pb">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">New Westwind GPS Pin</h3>
              <p className="text-[11px] font-mono-num text-slate-500">
                {lat.toFixed(6)}, {lng.toFixed(6)}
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
              Pin Name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Entrance Tree #4 or West Bed Corner"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AssetCategory)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                <option value="entrance_turf">Highlighted Turf Area</option>
                <option value="monument">Monument</option>
                <option value="bed">Bed / Mulch</option>
                <option value="tree_group">Entrance Tree(s)</option>
                <option value="meeting_point">Meeting Point</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as AssetStatus)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                <option value="confirm_on_site">Confirm On Site</option>
                <option value="ready">Ready</option>
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Zone
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as GeoAsset['zone'])}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold"
              >
                <option value="US-290 / Western Sky Entry">US-290 / Western Sky Entry</option>
                <option value="East Entrance">East Entrance</option>
                <option value="West Entrance">West Entrance</option>
                <option value="Center Median">Center Median</option>
                <option value="Westwind Park">Westwind Park</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                Qty / Size Label
              </label>
              <input
                value={quantityLabel}
                onChange={(e) => setQuantityLabel(e.target.value)}
                placeholder="e.g. 2 trees"
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Field verification notes…"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl font-bold bg-[#0e2620] text-white hover:bg-[#173d33] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Pin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
