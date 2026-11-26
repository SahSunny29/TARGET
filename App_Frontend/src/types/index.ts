export type WorkerDutyState = 'Active Ground Unit' | 'Inactive' | 'On Route' | 'Off Duty';

export interface WorkerProfile {
  id: string;
  code: string;
  name: string;
  permitNumber: string;
  sector: string;
  ward: string;
  division: string;
  dutyState: WorkerDutyState;
  avatarUrl?: string;
  assignedQuota: number;
}

export type CollectionStatus = 'PENDING' | 'COLLECTED' | 'ABSENT';

export interface HouseholdNode {
  id: string;
  uid: string;
  houseNumber: string;
  regNumber: string;
  residentName: string;
  address: string;
  zone: string;
  centreName: string;
  centreCode: string;
  avgWasteKg: number;
  complianceRate: number; // e.g. 95%
  status: CollectionStatus;
  coordinates: {
    lat: number;
    lng: number;
  };
  geofenceAccuracyMeters: number;
  bagsCollected?: number;
  collectedAt?: string;
  proofPhotoUri?: string;
  notes?: string;
}

export interface CollectionHistoryItem {
  id: string;
  householdUid: string;
  residentName: string;
  locationDetails: string;
  status: 'COLLECTED' | 'ABSENT';
  time: string;
  bags: number;
  timestamp: string;
}

export interface DailyAttendanceDay {
  day: number;
  status: 'PRESENT' | 'ABSENT' | 'OFF_DUTY';
  isToday?: boolean;
}

export interface WardSectorTelemetry {
  division: string;
  ward: string;
  sector: string;
  totalHouses: number;
  verifiedCount: number;
  collectedCount: number;
  absentCount: number;
  pendingCount: number;
  coveragePercentage: number;
  monthlyAttendanceScore: number;
  totalPickupsMonth: number;
  pickupHistory: Array<{
    dateLabel: string;
    count: number;
    isToday?: boolean;
  }>;
}

export interface OfflineProofPayload {
  id: string;
  householdUid: string;
  workerId: string;
  action: 'COLLECT' | 'ABSENT';
  bags: number;
  timestamp: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  photoUri?: string;
  syncStatus: 'QUEUED' | 'SYNCED' | 'FAILED';
}

export type RootStackParamList = {
  Login1: undefined;
  Login2: undefined;
  Home: undefined;
  QRScanner: undefined;
  House: { householdId?: string };
  Cam: { householdId?: string; actionType: 'COLLECT' | 'ABSENT' };
};
