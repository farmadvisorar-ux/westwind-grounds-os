import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Compass,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
  Plus,
  Search,
} from 'lucide-react';
import type { GeoAsset, RoleMode } from '../types';
import {
  googleDirectionsUrl,
  googleEarthUrl,
  googleMapsUrl,
  googleStreetViewUrl,
  haversineDistanceFeet,
} from '../utils/geo';
import { ENTRANCE_ZONE_POLYGON, MAP_CENTER } from '../data/seedData';

interface InteractiveMapViewProps {
  assets: GeoAsset[];
  role: RoleMode;
  onSelectAsset: (asset: GeoAsset) => void;
  onLogService: (asset: GeoAsset) => void;
  onDropNewPin: (lat: number, lng: number) => void;
  focusCoords?: { lat: number; lng: number; zoom?: number } | null;
  compact?: boolean;
}

type BaseLayerId = 'satellite' | 'street' | 'light';

const BASE_LAYERS: Record<
  BaseLayerId,
  { label: string; url: string; attribution: string }
> = {
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
  },
  street: {
    label: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  light: {
    label: 'Clean Map',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
};

function statusColor(status: GeoAsset['status']): string {
  switch (status) {
    case 'issue':
      return '#dc2626';
    case 'confirm_on_site':
      return '#d97706';
    case 'scheduled':
      return '#0284c7';
    case 'completed':
      return '#059669';
    default:
      return '#0f766e';
  }
}

function categoryGlyph(category: GeoAsset['category']): string {
  switch (category) {
    case 'meeting_point':
      return 'P';
    case 'entrance_turf':
      return 'T';
    case 'monument':
      return 'M';
    case 'bed':
      return 'B';
    case 'tree_group':
      return 'Tr';
    default:
      return '•';
  }
}

export function InteractiveMapView({
  assets,
  role,
  onSelectAsset,
  onLogService,
  onDropNewPin,
  focusCoords,
  compact = false,
}: InteractiveMapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const zoneLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);

  const [baseLayer, setBaseLayer] = useState<BaseLayerId>('satellite');
  const [filter, setFilter] = useState<
    'all' | 'entrance_turf' | 'monument' | 'bed' | 'tree_group' | 'confirm_on_site'
  >('all');
  const [showZone, setShowZone] = useState(true);
  const [search, setSearch] = useState('');
  const [pinDropMode, setPinDropMode] = useState(false);
  const [userGps, setUserGps] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      if (filter === 'confirm_on_site' && a.status !== 'confirm_on_site') return false;
      if (filter !== 'all' && filter !== 'confirm_on_site' && a.category !== filter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.zone.toLowerCase().includes(q)
      );
    });
  }, [assets, filter, search]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: MAP_CENTER,
      zoom: compact ? 16 : 17,
      zoomControl: true,
    });
    const cfg = BASE_LAYERS.satellite;
    tileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
    zoneLayerRef.current = L.layerGroup().addTo(map);
    markersLayerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [compact]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const cfg = BASE_LAYERS[baseLayer];
    tileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
    tileRef.current.bringToBack();
  }, [baseLayer]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const onClick = (e: L.LeafletMouseEvent) => {
      if (!pinDropMode) return;
      onDropNewPin(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
      setPinDropMode(false);
    };
    map.on('click', onClick);
    map.getContainer().style.cursor = pinDropMode ? 'crosshair' : '';
    return () => {
      map.off('click', onClick);
      map.getContainer().style.cursor = '';
    };
  }, [pinDropMode, onDropNewPin]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusCoords) return;
    map.flyTo([focusCoords.lat, focusCoords.lng], focusCoords.zoom ?? 18, {
      duration: 0.65,
    });
  }, [focusCoords]);

  useEffect(() => {
    const layer = zoneLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showZone) return;

    const poly = L.polygon(ENTRANCE_ZONE_POLYGON, {
      color: '#10b981',
      weight: 2.5,
      dashArray: '6 6',
      fillColor: '#10b981',
      fillOpacity: 0.14,
    });
    poly.bindTooltip(
      '<div style="font-size:11px;font-weight:700;">Entrance Service Zone (~1 ac est.)<br/><span style="font-weight:500;color:#475569;">Western Sky Blvd reference boundary</span></div>',
      { sticky: true }
    );
    poly.addTo(layer);
  }, [showZone]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    filteredAssets.forEach((asset) => {
      const color = statusColor(asset.status);
      const glyph = categoryGlyph(asset.category);
      const icon = L.divIcon({
        className: '',
        html: `<div class="ww-pin" style="width:30px;height:30px;background:${color};color:#fff;font-size:${glyph.length > 1 ? '10px' : '12px'};font-weight:800;">${glyph}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -14],
      });

      const distanceText = userGps
        ? `${haversineDistanceFeet(userGps.lat, userGps.lng, asset.lat, asset.lng).toLocaleString()} ft from you`
        : '';

      const wrap = document.createElement('div');
      wrap.className = 'p-3.5 text-slate-900 space-y-2';
      wrap.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span style="font-family:JetBrains Mono,monospace;font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;background:#f1f5f9;color:#0f172a;">${asset.code}</span>
          <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:${color}18;color:${color};text-transform:uppercase;">${asset.status.replace(/_/g, ' ')}</span>
        </div>
        <div>
          <div style="font-size:13px;font-weight:800;line-height:1.25;">${asset.name}</div>
          <div style="font-size:11px;color:#64748b;margin-top:2px;">${asset.zone}${asset.quantityLabel ? ' · ' + asset.quantityLabel : ''}</div>
          ${distanceText ? `<div style="font-size:10px;font-weight:700;color:#059669;margin-top:3px;">${distanceText}</div>` : ''}
        </div>
        <div style="font-size:11px;color:#334155;line-height:1.4;">${asset.notes}</div>
        <div style="font-family:JetBrains Mono,monospace;font-size:10px;color:#64748b;">
          ${asset.lat.toFixed(6)}, ${asset.lng.toFixed(6)}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding-top:4px;">
          <a href="${googleEarthUrl(asset.lat, asset.lng)}" target="_blank" rel="noreferrer" style="text-align:center;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;background:#0e2620;color:#fff;text-decoration:none;">Google Earth 3D</a>
          <a href="${googleDirectionsUrl(asset.lat, asset.lng)}" target="_blank" rel="noreferrer" style="text-align:center;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;background:#e2e8f0;color:#0f172a;text-decoration:none;">Directions</a>
          <a href="${googleMapsUrl(asset.lat, asset.lng)}" target="_blank" rel="noreferrer" style="text-align:center;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;background:#f1f5f9;color:#0f172a;text-decoration:none;">Google Maps</a>
          <a href="${googleStreetViewUrl(asset.lat, asset.lng)}" target="_blank" rel="noreferrer" style="text-align:center;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;background:#f1f5f9;color:#0f172a;text-decoration:none;">Street View</a>
        </div>
      `;

      const actionRow = document.createElement('div');
      actionRow.style.cssText = 'display:flex;gap:6px;padding-top:4px;';

      const detailsBtn = document.createElement('button');
      detailsBtn.textContent = 'Details';
      detailsBtn.style.cssText =
        'flex:1;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;cursor:pointer;';
      detailsBtn.onclick = () => onSelectAsset(asset);
      actionRow.appendChild(detailsBtn);

      if (role !== 'board') {
        const logBtn = document.createElement('button');
        logBtn.textContent = 'Log Service';
        logBtn.style.cssText =
          'flex:1;font-size:11px;font-weight:700;padding:6px 8px;border-radius:8px;border:none;background:#059669;color:#fff;cursor:pointer;';
        logBtn.onclick = () => onLogService(asset);
        actionRow.appendChild(logBtn);
      }

      wrap.appendChild(actionRow);

      const marker = L.marker([asset.lat, asset.lng], { icon }).bindPopup(wrap);
      marker.addTo(layer);
    });
  }, [filteredAssets, role, onSelectAsset, onLogService, userGps]);

  useEffect(() => {
    const layer = userLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!userGps) return;

    L.circle([userGps.lat, userGps.lng], {
      radius: Math.max(userGps.acc, 12),
      color: '#2563eb',
      weight: 1.5,
      fillColor: '#3b82f6',
      fillOpacity: 0.16,
    }).addTo(layer);

    L.circleMarker([userGps.lat, userGps.lng], {
      radius: 7,
      color: '#fff',
      weight: 2.5,
      fillColor: '#2563eb',
      fillOpacity: 1,
    })
      .bindPopup(
        `<div style="padding:10px 12px;font-size:11px;"><strong>Your Live GPS</strong><br/>${userGps.lat.toFixed(6)}, ${userGps.lng.toFixed(6)}<br/>Accuracy: ±${Math.round(userGps.acc * 3.28084)} ft</div>`
      )
      .addTo(layer);
  }, [userGps]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS not supported on this device.');
      return;
    }
    setGpsStatus('Locating GPS…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          acc: pos.coords.accuracy,
        };
        setUserGps(next);
        setGpsStatus(`GPS locked (±${Math.round(next.acc * 3.28084)} ft)`);
        mapRef.current?.flyTo([next.lat, next.lng], 17, { duration: 0.7 });
      },
      () => {
        setGpsStatus('Location denied — showing Westwind Entrance center.');
        mapRef.current?.flyTo(MAP_CENTER, 17, { duration: 0.7 });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleResetView = () => {
    mapRef.current?.flyTo(MAP_CENTER, compact ? 16 : 17, { duration: 0.6 });
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Westwind pins (monument, trees, beds, park)…"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(['satellite', 'street', 'light'] as BaseLayerId[]).map((id) => (
              <button
                key={id}
                onClick={() => setBaseLayer(id)}
                className={`shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1 ${
                  baseLayer === id
                    ? 'bg-[#0e2620] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Layers className="w-3 h-3" /> {BASE_LAYERS[id].label}
              </button>
            ))}

            <button
              onClick={() => setShowZone((v) => !v)}
              className={`shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                showZone
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              Zone
            </button>

            <button
              onClick={handleLocateMe}
              className="shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold bg-sky-600 text-white hover:bg-sky-700 transition cursor-pointer inline-flex items-center gap-1"
            >
              <Crosshair className="w-3 h-3" /> Locate Me
            </button>

            <button
              onClick={handleResetView}
              className="shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer inline-flex items-center gap-1"
            >
              <Compass className="w-3 h-3" /> Center
            </button>

            {role !== 'board' && (
              <button
                onClick={() => setPinDropMode((v) => !v)}
                className={`shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1 ${
                  pinDropMode
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Plus className="w-3 h-3" /> {pinDropMode ? 'Tap Map' : 'Drop Pin'}
              </button>
            )}

            <a
              href={googleEarthUrl(MAP_CENTER[0], MAP_CENTER[1], 480)}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 px-2.5 py-2 sm:py-1.5 rounded-xl text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition inline-flex items-center gap-1"
            >
              Earth 3D <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-0.5">
            {(
              [
                ['all', 'All Pins'],
                ['entrance_turf', 'Turf Zone'],
                ['monument', 'Monuments'],
                ['bed', 'Beds / Mulch'],
                ['tree_group', '12 Trees'],
                ['confirm_on_site', 'Site Check'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`shrink-0 px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  filter === key
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            {gpsStatus && <span className="font-semibold text-sky-700">{gpsStatus}</span>}
            <span className="font-mono-num">
              <MapPin className="w-3 h-3 inline mr-0.5 text-emerald-600" />
              {MAP_CENTER[0].toFixed(4)}, {MAP_CENTER[1].toFixed(4)}
            </span>
          </div>
        </div>
      </div>

      {/* Map Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs bg-[#0d1f1b]">
        <div
          ref={containerRef}
          className={compact ? 'h-[300px] sm:h-[360px] w-full' : 'h-[62vh] min-h-[380px] sm:h-[560px] w-full'}
        />
        {pinDropMode && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-[400] bg-amber-500 text-slate-950 text-xs font-extrabold px-4 py-1.5 rounded-full shadow-lg">
            Pin Drop Mode Active — click anywhere on the satellite map
          </div>
        )}
        <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur rounded-xl border border-slate-200/90 px-3 py-2 shadow-md text-[10px] flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0f766e]" /> Meeting / Bed
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0284c7]" /> Scheduled
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" /> Confirm On Site
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Completed
          </span>
        </div>
        <a
          href={googleDirectionsUrl(MAP_CENTER[0], MAP_CENTER[1])}
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-3 right-3 z-[400] bg-[#0e2620] text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-md inline-flex items-center gap-1.5 hover:bg-[#173d33] transition"
        >
          <Navigation className="w-3 h-3" /> Route to Entrance
        </a>
      </div>

      {!compact && (
        <div className="text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2 px-1">
          <span>
            Center coordinates reflect Western Sky Blvd off US-290, Elgin, TX 78621 (approx.). Verify exact pins & ~1 acre entrance turf during the Westwind Park walkthrough.
          </span>
          <a
            href={googleMapsUrl(MAP_CENTER[0], MAP_CENTER[1])}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-emerald-700 hover:underline"
          >
            Open in Google Maps →
          </a>
        </div>
      )}
    </div>
  );
}
