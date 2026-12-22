export type RoleMode = 'admin' | 'provider' | 'board';

export type AssetCategory =
  | 'entrance_turf'
  | 'monument'
  | 'bed'
  | 'tree_group'
  | 'meeting_point';

export type AssetStatus = 'ready' | 'scheduled' | 'confirm_on_site' | 'completed' | 'issue';

export interface GeoAsset {
  id: string;
  code: string;
  name: string;
  category: AssetCategory;
  zone:
    | 'US-290 / Western Sky Entry'
    | 'East Entrance'
    | 'West Entrance'
    | 'Center Median'
    | 'Westwind Park';
  lat: number;
  lng: number;
  status: AssetStatus;
  quantityLabel?: string;
  areaNote?: string;
  lastServiced?: string;
  notes: string;
  verified: boolean;
}

export type ServiceType =
  | 'mow_edge_trim_blow'
  | 'bed_maintenance'
  | 'mulch_install'
  | 'tree_pruning'
  | 'photo_request'
  | 'site_acreage_check'
  | 'add_on_quote';

export interface ServiceLog {
  id: string;
  assetId: string;
  assetName: string;
  assetCode: string;
  serviceType: ServiceType;
  crewName: string;
  technician: string;
  timestamp: string;
  status: 'completed' | 'pending_review' | 'issue_flagged' | 'photo_sent';
  visitNumber?: number;
  notes: string;
  gpsLat: number;
  gpsLng: number;
  gpsDistanceFt?: number;
  mulchCuYd?: number;
  treesPruned?: number;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
}

export interface MonthlyTemplateRow {
  id: string;
  month: string;
  short: string;
  season: 'growing' | 'dormant';
  cadence: 'Weekly (assumed)' | 'Biweekly (assumed)';
  plannedVisits: number;
  completedVisits: number;
  milestone?: string;
  note: string;
}

export interface ContactRecord {
  id: string;
  name: string;
  role: string;
  organization: string;
  email: string;
  phone?: string;
  isPrimary?: boolean;
  note?: string;
}

export interface PackGap {
  id: string;
  title: string;
  status: 'open' | 'assumption_applied' | 'confirm_on_site';
  summary: string;
  detail: string;
}

export interface ContractProfile {
  appName: string;
  communityName: string;
  streetCorridor: string;
  cityStateZip: string;
  highwayAccess: string;
  scopeBoundary: string;
  meetingPoint: string;
  managementCompany: string;
  estimatedTurfNote: string;
  treeCount: number;
  mulchCuYdPerYear: number;
  annualVisits: number;
  proposalSentDate: string;
  proposalFirmThrough: string;
  approvalStatus: string;
  startDateStatus: string;
  termStatus: string;
  weekdayStatus: string;
}
