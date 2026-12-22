import type {
  ContactRecord,
  ContractProfile,
  GeoAsset,
  HoaFeedbackItem,
  MonthlyTemplateRow,
  ServiceLog,
} from '../types';

// Center near Western Sky Blvd & US-290 entrance to Westwind Community, Elgin, TX 78621
export const MAP_CENTER: [number, number] = [30.3514, -97.4142];

// Approximate entrance corridor reference polygon for visual context only (to confirm on site)
export const ENTRANCE_ZONE_POLYGON: [number, number][] = [
  [30.3503, -97.4151],
  [30.3506, -97.4133],
  [30.3526, -97.4137],
  [30.3524, -97.4153],
];

export const CONTRACT_PROFILE: ContractProfile = {
  appName: 'Westwind Grounds OS',
  communityName: 'Westwind Community',
  streetCorridor: 'Western Sky Blvd',
  cityStateZip: 'Elgin, TX 78621',
  highwayAccess: 'Off US-290 (Travis County side)',
  scopeBoundary: 'Highlighted common areas, internal cul-de-sacs, entrance corridors & park-green areas (private residential yards excluded)',
  meetingPoint: 'Westwind Park',
  managementCompany: 'SpectrumAM',
  estimatedTurfNote: 'Highlighted common, cul-de-sac, corridor & park-green areas (private yards excluded)',
  treeCount: 12,
  mulchCuYdPerYear: 8,
  annualVisits: 42,
  annualPrice: 26225,
  monthlyInvoice: 2185.42,
  taxAndFees: 'No tax or fees',
  proposalFirmThrough: 'Dec 25, 2026',
  providerName: 'Harrison Landscape and Renovation LLC',
  providerPhoneNote: 'Dallas Office — Pending verification',
  tdaLicenseNote: 'TDA Commercial Applicator — On file / verify # prior to award',
  irrigatorLicenseNote: 'TCEQ Licensed Irrigator (LI) — On file / verify # prior to award',
  proposalSentDate: 'Dec 17, 2026',
  approvalStatus: 'Proposal firm through Dec 25, 2026',
  startDateStatus: 'Pending schedule confirmation',
  termStatus: 'Annual Service Plan',
  weekdayStatus: 'Assigned on route schedule',
};

export const CONTACTS: ContactRecord[] = [
  {
    id: 'krystal',
    name: 'Krystal Fernandez',
    role: 'Primary Contact',
    organization: 'SpectrumAM',
    email: 'KFernandez@spectrumam.com',
    phone: '512-834-3900',
    isPrimary: true,
    note: 'Community management primary contact for Westwind Community.',
  },
  {
    id: 'harrison',
    name: 'Harrison Landscape and Renovation LLC',
    role: 'Service Provider',
    organization: 'Harrison Landscape and Renovation LLC',
    email: 'Confirmed on official proposal',
    note: 'Dallas office phone, TDA Applicator #, and TCEQ Irrigator LI # pending confirmation.',
  },
];

export const INCLUDED_SCOPE = [
  {
    id: 'inc-mow',
    title: '42 Mowing Visits / Year',
    subtitle: 'Mow, edge, trim, and blow',
    detail:
      'Routine turf service across highlighted common areas, internal cul-de-sacs, entrance corridors, and park-green areas. Private residential yards excluded.',
    metric: '42 visits/yr',
  },
  {
    id: 'inc-beds',
    title: 'Biweekly Bed Maintenance',
    subtitle: 'Weeding, edging & debris detail',
    detail:
      'Biweekly maintenance of monument and common planting beds to keep borders crisp and weed-free.',
    metric: 'Biweekly',
  },
  {
    id: 'inc-mulch',
    title: 'Mulch Installation',
    subtitle: 'Annual mulch refresh',
    detail: '8 cubic yards of mulch supplied and installed per year across common planting beds.',
    metric: '8 cu yd/yr',
  },
  {
    id: 'inc-trees',
    title: 'Tree Pruning',
    subtitle: 'Canopy clearance & shaping',
    detail: 'Annual pruning of 12 designated trees to maintain sightlines, monument visibility, and clean clearance.',
    metric: '12 trees/yr',
  },
  {
    id: 'inc-photos',
    title: 'Before / After Photos',
    subtitle: 'Documentation on request',
    detail: 'Service documentation photos captured on request and posted in this portal for SpectrumAM and the HOA.',
    metric: 'On request',
  },
];

export const EXCLUDED_ADDONS = [
  {
    id: 'exc-fert',
    title: 'Fertilization Program',
    status: 'Available · Optional add-on',
    note: 'Available separately upon board or SpectrumAM request.',
  },
  {
    id: 'exc-weed',
    title: 'Weed Control Applications',
    status: 'Available · Optional add-on',
    note: 'Targeted pre/post-emergent turf applications available as an optional add-on.',
  },
  {
    id: 'exc-irr',
    title: 'Irrigation Inspections & Repairs',
    status: 'Available · Optional add-on',
    note: 'System checks, head adjustments, and repairs available outside base scope.',
  },
];

export const INITIAL_ASSETS: GeoAsset[] = [
  {
    id: 'ww-park',
    code: 'WW-MTG',
    name: 'Westwind Park (Meeting Point)',
    category: 'meeting_point',
    zone: 'Westwind Park',
    lat: 30.3529,
    lng: -97.4148,
    status: 'ready',
    quantityLabel: 'Meeting Point',
    notes: 'Designated on-site meeting point for walkthroughs, acreage confirmation, and board check-ins.',
    verified: false,
  },
  {
    id: 'ww-turf-main',
    code: 'WW-TRF-01',
    name: 'Western Sky Blvd Highlighted Turf Areas',
    category: 'entrance_turf',
    zone: 'US-290 / Western Sky Entry',
    lat: 30.3514,
    lng: -97.4142,
    status: 'confirm_on_site',
    quantityLabel: 'Highlighted areas',
    areaNote: 'Highlighted-areas turf scope across Westwind Community',
    notes: 'Mow, edge, trim, blow (42 visits/yr) across all highlighted service areas.',
    verified: false,
  },
  {
    id: 'ww-mon-e',
    code: 'WW-MON-E',
    name: 'East Entrance Monument & Corner',
    category: 'monument',
    zone: 'East Entrance',
    lat: 30.3508,
    lng: -97.4136,
    status: 'scheduled',
    quantityLabel: 'Monument + Bed',
    notes: 'Primary US-290 / Western Sky Blvd east entry side. Keep signage clear of turf and canopy.',
    verified: false,
  },
  {
    id: 'ww-mon-w',
    code: 'WW-MON-W',
    name: 'West Entrance Monument & Corner',
    category: 'monument',
    zone: 'West Entrance',
    lat: 30.3509,
    lng: -97.4148,
    status: 'scheduled',
    quantityLabel: 'Monument + Bed',
    notes: 'Primary US-290 / Western Sky Blvd west entry side. Included in entrance bed maintenance and mulch.',
    verified: false,
  },
  {
    id: 'ww-bed-med',
    code: 'WW-BED-01',
    name: 'Center Median Entrance Bed',
    category: 'bed',
    zone: 'Center Median',
    lat: 30.3512,
    lng: -97.4142,
    status: 'ready',
    quantityLabel: 'Part of 8 cu yd/yr',
    notes: 'Annual mulch refresh included in 8 cu yd/yr allocation across entrance beds.',
    verified: false,
  },
  {
    id: 'ww-bed-n',
    code: 'WW-BED-02',
    name: 'North Entry Flare Beds',
    category: 'bed',
    zone: 'US-290 / Western Sky Entry',
    lat: 30.3519,
    lng: -97.4141,
    status: 'ready',
    quantityLabel: 'Part of 8 cu yd/yr',
    notes: 'Entrance bed detailing, weed pulls, and crisp bed edging.',
    verified: false,
  },
  {
    id: 'ww-trees-e',
    code: 'WW-TR-E',
    name: 'East Entrance Trees (6 of 12)',
    category: 'tree_group',
    zone: 'East Entrance',
    lat: 30.3515,
    lng: -97.4136,
    status: 'confirm_on_site',
    quantityLabel: '6 trees (est. split)',
    notes: 'Part of 12 entrance trees pruned annually. Confirm exact tree tagging on initial walkthrough.',
    verified: false,
  },
  {
    id: 'ww-trees-w',
    code: 'WW-TR-W',
    name: 'West Entrance Trees (6 of 12)',
    category: 'tree_group',
    zone: 'West Entrance',
    lat: 30.3516,
    lng: -97.4148,
    status: 'confirm_on_site',
    quantityLabel: '6 trees (est. split)',
    notes: 'Part of 12 entrance trees pruned annually. Maintain clearance along Western Sky Blvd sightlines.',
    verified: false,
  },
];

// Working assumption ONLY — labeled everywhere as unagreed template
export const INITIAL_SCHEDULE: MonthlyTemplateRow[] = [
  { id: 'jan', month: 'January', short: 'Jan', season: 'dormant', cadence: 'Biweekly', plannedVisits: 2, completedVisits: 0, note: 'Dormant season' },
  { id: 'feb', month: 'February', short: 'Feb', season: 'dormant', cadence: 'Biweekly', plannedVisits: 2, completedVisits: 0, milestone: 'Pre-spring cleanup review', note: 'Dormant season' },
  { id: 'mar', month: 'March', short: 'Mar', season: 'growing', cadence: 'Weekly', plannedVisits: 4, completedVisits: 0, milestone: 'Mulch target (8 cu yd/yr)', note: 'Growing season' },
  { id: 'apr', month: 'April', short: 'Apr', season: 'growing', cadence: 'Weekly', plannedVisits: 5, completedVisits: 0, note: 'Growing season' },
  { id: 'may', month: 'May', short: 'May', season: 'growing', cadence: 'Weekly', plannedVisits: 4, completedVisits: 0, note: 'Growing season' },
  { id: 'jun', month: 'June', short: 'Jun', season: 'growing', cadence: 'Weekly', plannedVisits: 4, completedVisits: 0, note: 'Growing season' },
  { id: 'jul', month: 'July', short: 'Jul', season: 'growing', cadence: 'Weekly', plannedVisits: 5, completedVisits: 0, note: 'Growing season' },
  { id: 'aug', month: 'August', short: 'Aug', season: 'growing', cadence: 'Weekly', plannedVisits: 4, completedVisits: 0, note: 'Growing season' },
  { id: 'sep', month: 'September', short: 'Sep', season: 'growing', cadence: 'Weekly', plannedVisits: 5, completedVisits: 0, note: 'Growing season' },
  { id: 'oct', month: 'October', short: 'Oct', season: 'growing', cadence: 'Weekly', plannedVisits: 4, completedVisits: 0, milestone: 'Tree pruning target (12 trees/yr)', note: 'Growing season' },
  { id: 'nov', month: 'November', short: 'Nov', season: 'dormant', cadence: 'Biweekly', plannedVisits: 2, completedVisits: 0, note: 'Dormant season' },
  { id: 'dec', month: 'December', short: 'Dec', season: 'dormant', cadence: 'Biweekly', plannedVisits: 1, completedVisits: 0, note: 'Dormant season (35 + 7 = 42)' },
];

export const INITIAL_FEEDBACK: HoaFeedbackItem[] = [];

export const INITIAL_LOGS: ServiceLog[] = [];
